import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { api, getErrorMessage } from '../../services/api';
import WantedCard from '../../components/WantedCard';

const COLORS = {
  background: '#f7f8fb',
  ink: '#18212f',
  muted: '#667085',
  accent: '#a32020',
  white: '#ffffff',
};

export default function MyCasesScreen() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');

  const loadCases = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setLoadError('');

    try {
      const data = await api.listWanted();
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
      loadCases();
    }, [loadCases]),
  );

  const confirmDelete = (item) => {
    Alert.alert(
      'Excluir caso',
      `Tem certeza de que deseja excluir "${item.titulo || 'este caso'}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.deleteWanted(item.id);
              setItems((current) => current.filter((entry) => entry.id !== item.id));
              Alert.alert('Caso excluído', 'O registro foi removido da sua lista.');
            } catch (error) {
              Alert.alert('Erro ao excluir', getErrorMessage(error));
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>INVESTIGAÇÕES</Text>
          <Text style={styles.heading}>Meus casos salvos</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/form')}
          accessibilityRole="button"
          accessibilityLabel="Cadastrar novo caso"
        >
          <Text style={styles.addButtonText}>+ Novo</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.accent} size="large" />
          <Text style={styles.message}>Carregando casos...</Text>
        </View>
      ) : loadError ? (
        <View style={styles.center}>
          <Text style={styles.error}>{loadError}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => loadCases()}>
            <Text style={styles.retryText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item, index) => item.id || `${item.titulo}-${index}`}
          renderItem={({ item }) => (
            <WantedCard
              item={item}
              onEdit={() => router.push({ pathname: '/form', params: { id: item.id } })}
              onDelete={() => confirmDelete(item)}
            />
          )}
          contentContainerStyle={items.length ? styles.list : styles.emptyList}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadCases(true)}
              tintColor={COLORS.accent}
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyTitle}>Sua lista está vazia</Text>
              <Text style={styles.message}>
                Cadastre um caso ou salve um procurado da lista pública do FBI.
              </Text>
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
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 18,
    paddingHorizontal: 20,
  },
  eyebrow: {
    color: COLORS.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  heading: {
    color: COLORS.ink,
    fontSize: 23,
    fontWeight: '800',
    marginTop: 5,
  },
  addButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  list: {
    paddingBottom: 24,
    paddingHorizontal: 16,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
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
  emptyTitle: {
    color: COLORS.ink,
    fontSize: 18,
    fontWeight: '700',
  },
  error: {
    color: COLORS.accent,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
  retryButton: {
    borderColor: COLORS.accent,
    borderRadius: 9,
    borderWidth: 1,
    marginTop: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  retryText: {
    color: COLORS.accent,
    fontWeight: '700',
  },
});
