import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { api, getErrorMessage } from '../../services/api';
import WantedCard from '../../components/WantedCard';

const COLORS = {
  background: '#f7f8fb',
  ink: '#18212f',
  muted: '#667085',
  accent: '#a32020',
};

export default function FbiScreen() {
  const [items, setItems] = useState([]);
  const [savedUids, setSavedUids] = useState(() => new Set());
  const [savingUid, setSavingUid] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');

  const loadFbiList = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setLoadError('');

    try {
      const data = await api.listFbiWanted();
      setItems(Array.isArray(data) ? data : []);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadFbiList();
    }, [loadFbiList]),
  );

  const saveWanted = async (item) => {
    const uid = item.uid;
    const title = item.title?.trim();
    if (!title) {
      Alert.alert('Título indisponível', 'Este registro do FBI não possui título e não pode ser salvo.');
      return;
    }

    setSavingUid(uid);

    try {
      await api.createWanted({
        fbiUid: uid,
        titulo: title,
        descricao: item.description || '',
        recompensa: item.reward_text || '',
        imagemUrl: item.imageUrl || '',
        statusInvestigacao: 'Em aberto',
        observacoesUsuario: '',
      });
      setSavedUids((current) => new Set(current).add(uid));
      Alert.alert('Procurado salvo', 'O registro foi adicionado à sua lista.');
    } catch (error) {
      Alert.alert('Não foi possível salvar', getErrorMessage(error));
    } finally {
      setSavingUid(null);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>FBI — LISTA PÚBLICA</Text>
        <Text style={styles.heading}>Procurados oficiais</Text>
        <Text style={styles.subtitle}>
          Salve um registro para acompanhá-lo nos seus casos.
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.accent} size="large" />
          <Text style={styles.message}>Consultando o FBI...</Text>
        </View>
      ) : loadError ? (
        <View style={styles.center}>
          <Text style={styles.error}>{loadError}</Text>
          <Text style={styles.message}>
            Verifique se o backend está ativo e se consegue acessar a API pública do FBI.
          </Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item, index) => item.uid || `${item.title}-${index}`}
          renderItem={({ item }) => (
            <WantedCard
              item={item}
              official
              saved={savedUids.has(item.uid)}
              saving={savingUid === item.uid}
              onSave={() => saveWanted(item)}
            />
          )}
          contentContainerStyle={items.length ? styles.list : styles.emptyList}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadFbiList(true)}
              tintColor={COLORS.accent}
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.message}>Nenhum procurado foi retornado pelo FBI.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: COLORS.background,
    flex: 1,
    paddingTop: 58,
  },
  header: {
    paddingBottom: 17,
    paddingHorizontal: 20,
  },
  eyebrow: {
    color: COLORS.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.3,
  },
  heading: {
    color: COLORS.ink,
    fontSize: 23,
    fontWeight: '800',
    marginTop: 5,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
  },
  list: {
    paddingBottom: 24,
    paddingHorizontal: 16,
  },
  emptyList: {
    flexGrow: 1,
  },
  center: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  message: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 12,
    textAlign: 'center',
  },
  error: {
    color: COLORS.accent,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
});
