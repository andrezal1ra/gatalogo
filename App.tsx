import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler, FlatList, Image, Linking, Pressable, RefreshControl, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, Button, Chip, Dialog, IconButton, Portal, TextInput, MD3LightTheme, PaperProvider, Searchbar, SegmentedButtons, Surface, Text } from 'react-native-paper';
import type { Favorite } from './src/favorites-api';
import { useFavorites } from './src/useFavorites';
import { Ionicons } from '@expo/vector-icons';
import { Breed, breedImage, fetchBreeds } from './src/api';

const palette = { bg: '#FFF9F5', ink: '#302A35', muted: '#857E88', pink: '#FCE0E7', accent: '#D95580', white: '#FFFFFF', line: '#F0E7E8' };
const scoreLabels: [keyof Breed, string][] = [['affection_level', 'Carinho'], ['adaptability', 'Adaptação'], ['energy_level', 'Energia'], ['intelligence', 'Inteligência'], ['child_friendly', 'Com crianças']];

function Photo({ breed, style }: { breed: Breed; style?: object }) {
  const [failed, setFailed] = useState(false);
  const uri = breedImage(breed);
  useEffect(() => setFailed(false), [uri]);
  if (!uri || failed) return <View style={[styles.photo, styles.photoFallback, style]}><Text style={{ fontSize: 46 }}>🐈</Text></View>;
  return <Image source={{ uri }} style={[styles.photo, style]} resizeMode="cover" onError={() => setFailed(true)} />;
}

const theme = { ...MD3LightTheme, colors: { ...MD3LightTheme.colors, primary: palette.accent, secondaryContainer: palette.pink, onSecondaryContainer: palette.ink, background: palette.bg, surface: palette.white } };

export default function App() {
  return <SafeAreaProvider><PaperProvider theme={theme}><Gatalogo /></PaperProvider></SafeAreaProvider>;
}

function Gatalogo() {
  const [breeds, setBreeds] = useState<Breed[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [origin, setOrigin] = useState('Todos');
  const [selected, setSelected] = useState<Breed | null>(null);
  const [tab, setTab] = useState('catalog');
  const saved = useFavorites();
  const [editor, setEditor] = useState<{ breed: Breed; record?: Favorite } | null>(null);
  const [deleting, setDeleting] = useState<Favorite | null>(null);
  const [nickname, setNickname] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const recordFor = (breed: Breed) => saved.records.find(r => r.breedId === breed.id);
  const isFavorite = (breed: Breed) => !!recordFor(breed);
  const openEditor = (breed: Breed, record?: Favorite) => {
    setNickname(record?.nickname ?? breed.name);
    setNotes(record?.notes ?? '');
    setFormError('');
    setEditor({ breed, record });
  };
  const favoriteAction = (breed: Breed) => {
    setFormError('');
    const record = recordFor(breed);
    if (record) setDeleting(record); else openEditor(breed);
  };
  const favoriteButton = (breed: Breed) => <IconButton
    icon={isFavorite(breed) ? 'heart' : 'heart-outline'} iconColor={palette.accent}
    accessibilityLabel={`${isFavorite(breed) ? 'Excluir' : 'Cadastrar'} favorito ${breed.name}`}
    disabled={!saved.ready || saved.busy || saved.loading} onPress={() => favoriteAction(breed)} />;
  const storageNotice = saved.error ? <Surface style={{ padding: 14, margin: 12 }} accessibilityLiveRegion="polite">
    <Text>{saved.error}</Text><Button disabled={saved.busy || saved.loading} onPress={() => void saved.reload()}>Atualizar favoritos</Button>
  </Surface> : null;
  const saveForm = async () => {
    if (!editor || !nickname.trim() || nickname.trim().length > 60 || notes.length > 1000) return;
    setFormError('');
    const ok = editor.record
      ? await saved.update(editor.record.id, { nickname: nickname.trim(), notes })
      : await saved.create(editor.breed.id, { nickname: nickname.trim(), notes });
    if (ok) setEditor(null);
    else setFormError('Não foi possível salvar. Feche este formulário e atualize a lista para conferir o estado no servidor antes de tentar novamente.');
  };
  const dialogs = <Portal>
    <Dialog visible={!!editor} dismissable={!saved.busy} onDismiss={() => { if (!saved.busy) setEditor(null); }}>
      <Dialog.Title>{editor?.record ? 'Editar favorito' : 'Cadastrar favorito'}</Dialog.Title>
      <Dialog.ScrollArea style={{ maxHeight: 330 }}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingVertical: 12, gap: 12 }}>
        <Text>Raça: {editor?.breed.name}</Text>
        <TextInput mode="outlined" label="Apelido *" accessibilityLabel="Apelido do favorito" value={nickname} onChangeText={setNickname} maxLength={60} disabled={saved.busy}/>
        <TextInput mode="outlined" label="Observações" accessibilityLabel="Observações do favorito" value={notes} onChangeText={setNotes} maxLength={1000} multiline numberOfLines={3} disabled={saved.busy}/>
        <Text>{notes.length}/1000 caracteres</Text>
        {!!formError && <Text accessibilityLiveRegion="polite" style={{ color: theme.colors.error }}>{formError}</Text>}
      </ScrollView></Dialog.ScrollArea>
      <Dialog.Actions><Button disabled={saved.busy} onPress={() => setEditor(null)}>Cancelar</Button><Button loading={saved.busy} disabled={saved.busy || !saved.ready || !nickname.trim()} onPress={() => void saveForm()}>Salvar</Button></Dialog.Actions>
    </Dialog>
    <Dialog visible={!!deleting} dismissable={!saved.busy} onDismiss={() => { if (!saved.busy) setDeleting(null); }}>
      <Dialog.Title>Excluir favorito?</Dialog.Title>
      <Dialog.Content><Text>Excluir {deleting?.nickname} dos favoritos salvos? Você poderá cadastrar a raça novamente.</Text>{!!formError && <Text style={{ color: theme.colors.error }}>{formError}</Text>}</Dialog.Content>
      <Dialog.Actions><Button disabled={saved.busy} onPress={() => { setDeleting(null); setFormError(''); }}>Cancelar</Button><Button loading={saved.busy} disabled={saved.busy || !saved.ready} onPress={() => void (async () => {
        if (!deleting) return;
        if (await saved.remove(deleting.id)) { setDeleting(null); setFormError(''); }
        else setFormError('Não foi possível excluir. Feche e atualize a lista antes de tentar novamente.');
      })()}>Excluir</Button></Dialog.Actions>
    </Dialog>
  </Portal>;

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (editor || deleting) { if (!saved.busy) { setEditor(null); setDeleting(null); } return true; }
      if (selected) { setSelected(null); return true; }
      if (tab === 'favorites') { setTab('catalog'); return true; }
      return false;
    });
    return () => back.remove();
  }, [selected, tab, editor, deleting, saved.busy]);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true); else setLoading(true);
    setError('');
    try { setBreeds(await fetchBreeds()); }
    catch (err) { setError(err instanceof Error && err.name !== 'AbortError' && !(err instanceof TypeError) ? err.message : 'Não foi possível carregar os gatinhos. Verifique sua conexão e tente novamente.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const source = tab === 'favorites' ? saved.favorites : breeds;
  const origins = useMemo(() => ['Todos', ...Array.from(new Set(source.map(b => b.origin).filter(Boolean))).sort()], [source]);
  const filtered = useMemo(() => source.filter(b => (origin === 'Todos' || b.origin === origin) && `${b.name} ${b.origin} ${b.temperament}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [source, origin, query]);

  if (selected) return (
    <SafeAreaView style={styles.safe}>
      {dialogs}
      <StatusBar barStyle="dark-content" />
      {storageNotice}
      <ScrollView contentContainerStyle={{ paddingBottom: 36 }}>
        <View style={styles.detailTop}><IconButton icon="arrow-left" accessibilityLabel="Voltar à lista" onPress={() => setSelected(null)}/><Text style={styles.detailTopText}>Conheça a raça</Text>{favoriteButton(selected)}</View>
        <Photo breed={selected} style={styles.heroPhoto}/>
        <View style={styles.detailBody}>
          <Text style={styles.detailTitle}>{selected.name}</Text><Button mode="contained-tonal" icon={isFavorite(selected) ? "heart" : "heart-outline"} disabled={!saved.ready || saved.busy || saved.loading} loading={saved.busy} onPress={() => favoriteAction(selected)}>{isFavorite(selected) ? "Excluir favorito" : "Cadastrar favorito"}</Button>
          {recordFor(selected) && <Surface style={{ marginTop: 16, padding: 14, borderRadius: 12 }}>
            <Text variant="titleMedium">{recordFor(selected)?.nickname}</Text>
            <Text style={{ marginVertical: 8 }}>{recordFor(selected)?.notes || 'Sem observações.'}</Text>
            <Button icon="pencil" disabled={!saved.ready || saved.busy || saved.loading} onPress={() => openEditor(selected, recordFor(selected))}>Editar favorito</Button>
          </Surface>}
          <View style={styles.originPill}><Ionicons name="location-outline" size={15} color={palette.accent}/><Text style={styles.originText}>{selected.origin || 'Origem desconhecida'}</Text></View>
          <Text style={styles.sectionTitle}>Sobre a raça</Text><Text style={styles.paragraph}>{selected.description || 'Descrição indisponível.'}</Text>
          <Text style={styles.sectionTitle}>Temperamento</Text><Text style={styles.paragraph}>{selected.temperament || 'Não informado'}</Text>
          <View style={styles.lifeBox}><Ionicons name="heart-outline" size={22} color={palette.accent}/><View><Text style={styles.lifeLabel}>Expectativa de vida</Text><Text style={styles.lifeValue}>{selected.life_span || 'Não informada'} anos</Text></View></View>
          <Text style={styles.sectionTitle}>Características</Text>
          {scoreLabels.map(([key, label]) => typeof selected[key] === 'number' ? <View key={key} style={styles.scoreRow}><Text style={styles.scoreLabel}>{label}</Text><View style={styles.dots}>{[1,2,3,4,5].map(i => <View key={i} style={[styles.dot, i <= (selected[key] as number) && styles.dotOn]}/>)}</View></View> : null)}
          {selected.wikipedia_url ? <Pressable style={styles.wikiButton} onPress={() => Linking.openURL(selected.wikipedia_url!)}><Text style={styles.wikiText}>Saiba mais na Wikipédia</Text><Ionicons name="open-outline" size={17} color={palette.white}/></Pressable> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.safe}>
      {dialogs}
      {storageNotice}
      <SegmentedButtons style={{ marginHorizontal: 18, marginTop: 8 }} value={tab} onValueChange={value => { setTab(value); setQuery(''); setOrigin('Todos'); }} buttons={[{ value: 'catalog', label: 'Catálogo', icon: 'paw' }, { value: 'favorites', label: 'Favoritos', icon: 'heart' }]} />
      <StatusBar barStyle="dark-content" />
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columns}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={tab === 'catalog' ? refreshing : saved.loading} onRefresh={() => void (tab === 'catalog' ? load(true) : saved.reload())} tintColor={palette.accent}/>}
        ListHeaderComponent={<>
          <View style={styles.header}><View><Text style={styles.eyebrow}>SEU UNIVERSO FELINO</Text><Text style={styles.brand}>Gatálogo <Text style={{ color: palette.accent }}>♥</Text></Text></View><View style={styles.paw}><Text style={{ fontSize: 27 }}>🐱</Text></View></View>
          <View style={styles.banner}><View style={{ flex: 1 }}><Text style={styles.bannerTitle}>Apaixone-se por cada gatinho!</Text><Text style={styles.bannerText}>Descubra raças, histórias e curiosidades.</Text></View><Text style={{ fontSize: 65 }}>🐈</Text></View>
          <Searchbar style={{ backgroundColor: palette.white, marginBottom: 22 }} placeholder="Busque uma raça..." accessibilityLabel="Buscar raça por nome, origem ou temperamento" value={query} onChangeText={setQuery} />
          <Text style={styles.filterTitle}>Filtrar por origem</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 24 }} contentContainerStyle={{ gap: 8 }}>{origins.map(o => <Chip key={o} selected={origin === o} onPress={() => setOrigin(o)} style={{ backgroundColor: origin === o ? palette.pink : palette.white }} textStyle={{ color: palette.ink }}>{o}</Chip>)}</ScrollView>
          <View style={styles.results}><Text style={styles.resultsTitle}>{tab === 'favorites' ? 'Suas raças favoritas' : 'Explore as raças'}</Text><Text style={styles.count}>{filtered.length} raças</Text></View>
          {(tab === 'catalog' ? loading : saved.loading) && <View style={styles.center}><ActivityIndicator size="large" color={palette.accent}/><Text style={styles.help}>Carregando gatinhos...</Text></View>}
          {tab === 'catalog' && !!error && <View style={styles.center}><Text style={styles.help}>{error}</Text><Button mode="contained" onPress={() => void load()}>Tentar novamente</Button></View>}
          {(tab === 'favorites' ? !saved.loading : !loading && !error) && filtered.length === 0 && <View style={styles.center}><Text style={{ fontSize: 35 }}>🐾</Text><Text style={styles.help}>{tab === 'favorites' && !saved.favorites.length ? 'Nenhum favorito disponível. Cadastre uma raça pelo coração no catálogo.' : 'Nenhuma raça encontrada para estes filtros.'}</Text></View>}
        </>}
        renderItem={({ item }) => <Surface elevation={0} style={styles.card}><Pressable accessibilityRole="button" accessibilityLabel={`Ver detalhes de ${item.name}`} onPress={() => setSelected(item)}><Photo breed={item} style={styles.cardPhoto}/><View style={styles.cardContent}><Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text><Text style={styles.cardOrigin} numberOfLines={1}>📍 {item.origin || 'Desconhecida'}</Text><View style={styles.cardFooter}><Text style={styles.cardMore}>Ver detalhes</Text><Ionicons name="arrow-forward" size={16} color={palette.accent}/></View></View></Pressable>{tab === 'favorites' && <View style={{ paddingHorizontal: 12 }}><Text variant="titleSmall">{recordFor(item)?.nickname}</Text><Text numberOfLines={2}>{recordFor(item)?.notes || 'Sem observações.'}</Text><Button icon="pencil" compact disabled={!saved.ready || saved.busy || saved.loading} onPress={() => openEditor(item, recordFor(item))}>Editar</Button></View>}<View style={{ alignItems: 'flex-end' }}>{favoriteButton(item)}</View></Surface>}
        ListFooterComponent={<Text style={styles.footer}>Feito com ♥, TheCatAPI e MongoDB</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.bg, paddingTop: 0 }, list: { paddingHorizontal: 18, paddingTop: 22, paddingBottom: 22 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }, eyebrow: { color: palette.accent, fontWeight: '800', fontSize: 10, letterSpacing: 2 }, brand: { color: palette.ink, fontSize: 31, fontWeight: '900', marginTop: 3 }, paw: { backgroundColor: palette.pink, borderRadius: 18, padding: 13 },
  banner: { backgroundColor: '#F9DFE6', borderRadius: 24, padding: 19, flexDirection: 'row', alignItems: 'center', marginBottom: 23, minHeight: 142 }, bannerTitle: { fontSize: 21, fontWeight: '900', color: palette.ink, lineHeight: 27 }, bannerText: { color: '#7E6570', fontSize: 12, lineHeight: 18, marginTop: 9 },
  search: { flexDirection: 'row', alignItems: 'center', backgroundColor: palette.white, borderRadius: 16, paddingHorizontal: 15, height: 54, marginBottom: 22, borderWidth: 1, borderColor: palette.line }, searchInput: { flex: 1, paddingHorizontal: 11, color: palette.ink, fontSize: 14 }, filterTitle: { fontSize: 14, fontWeight: '800', marginBottom: 12, color: palette.ink },
  chip: { paddingHorizontal: 17, paddingVertical: 10, borderRadius: 30, backgroundColor: palette.white, borderWidth: 1, borderColor: palette.line }, chipActive: { backgroundColor: palette.accent, borderColor: palette.accent }, chipText: { color: palette.muted, fontWeight: '700', fontSize: 12 }, chipTextActive: { color: palette.white },
  results: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }, resultsTitle: { fontSize: 20, fontWeight: '900', color: palette.ink }, count: { color: palette.muted, fontSize: 12 }, columns: { gap: 12, marginBottom: 12 },
  card: { flex: 1, minWidth: 0, backgroundColor: palette.white, borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: palette.line }, photo: { backgroundColor: palette.pink }, photoFallback: { alignItems: 'center', justifyContent: 'center' }, cardPhoto: { width: '100%', height: 150 }, cardContent: { padding: 12 }, cardTitle: { fontSize: 15, fontWeight: '900', color: palette.ink }, cardOrigin: { fontSize: 11, color: palette.muted, marginTop: 5 }, cardFooter: { marginTop: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, cardMore: { color: palette.accent, fontSize: 11, fontWeight: '800' },
  center: { alignItems: 'center', justifyContent: 'center', paddingVertical: 35, gap: 12 }, help: { textAlign: 'center', color: palette.muted, lineHeight: 21 }, retry: { backgroundColor: palette.accent, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12 }, retryText: { color: palette.white, fontWeight: '800' }, footer: { textAlign: 'center', marginTop: 18, color: palette.muted, fontSize: 11 },
  detailTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 15 }, back: { backgroundColor: palette.white, padding: 10, borderRadius: 14 }, detailTopText: { fontWeight: '900', fontSize: 16, color: palette.ink }, heroPhoto: { width: '100%', height: 290 }, detailBody: { paddingHorizontal: 23, paddingTop: 24 }, detailTitle: { fontSize: 32, fontWeight: '900', color: palette.ink }, originPill: { flexDirection: 'row', gap: 6, alignItems: 'center', alignSelf: 'flex-start', backgroundColor: palette.pink, borderRadius: 25, paddingVertical: 8, paddingHorizontal: 12, marginTop: 12 }, originText: { color: palette.accent, fontWeight: '800', fontSize: 12 }, sectionTitle: { fontSize: 18, fontWeight: '900', color: palette.ink, marginTop: 27, marginBottom: 9 }, paragraph: { color: '#706974', fontSize: 14, lineHeight: 23 }, lifeBox: { marginTop: 25, flexDirection: 'row', gap: 13, alignItems: 'center', padding: 18, backgroundColor: palette.pink, borderRadius: 17 }, lifeLabel: { color: '#7E6570', fontSize: 12 }, lifeValue: { color: palette.ink, fontSize: 17, fontWeight: '900', marginTop: 3 }, scoreRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 9 }, scoreLabel: { color: palette.ink, fontSize: 14 }, dots: { flexDirection: 'row', gap: 6 }, dot: { width: 13, height: 13, borderRadius: 7, backgroundColor: '#EDE3E7' }, dotOn: { backgroundColor: palette.accent }, wikiButton: { marginTop: 28, backgroundColor: palette.accent, borderRadius: 15, padding: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10 }, wikiText: { color: palette.white, fontWeight: '800' }
});
