import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const COLORS = {
  ink: '#18212f',
  muted: '#667085',
  border: '#e5e9f0',
  paper: '#ffffff',
  accent: '#a32020',
  pale: '#f4f6f9',
};

export default function WantedCard({
  item,
  official = false,
  saved = false,
  saving = false,
  onEdit,
  onDelete,
  onSave,
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = item.imagemUrl || item.imageUrl;
  const title = item.titulo || item.title || 'Sem título';
  const description = item.descricao || item.description;
  const reward = item.recompensa || item.reward_text;
  const status = item.statusInvestigacao || 'Em aberto';

  return (
    <View style={styles.card}>
      <View style={styles.main}>
        {imageUrl && !imageFailed ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
            accessibilityLabel={`Foto de ${title}`}
          />
        ) : (
          <View style={[styles.image, styles.imageFallback]}>
            <Text style={styles.fallbackText}>Sem foto</Text>
          </View>
        )}

        <View style={styles.content}>
          <Text style={styles.title}>{title}</Text>
          {!official && <Text style={styles.status}>{status}</Text>}
          {reward ? <Text style={styles.reward}>Recompensa: {reward}</Text> : null}
        </View>
      </View>

      {description ? (
        <Text style={styles.description} numberOfLines={official ? 4 : 3}>
          {description}
        </Text>
      ) : null}

      {official ? (
        <TouchableOpacity
          style={[styles.primaryButton, (saved || saving) && styles.disabledButton]}
          onPress={onSave}
          disabled={saved || saving}
          accessibilityRole="button"
        >
          {saving ? (
            <ActivityIndicator color={COLORS.paper} size="small" />
          ) : (
            <Text style={styles.primaryButtonText}>
              {saved ? 'Salvo na minha lista' : 'Salvar na Minha Lista'}
            </Text>
          )}
        </TouchableOpacity>
      ) : (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={onEdit}
            accessibilityRole="button"
          >
            <Text style={styles.secondaryButtonText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={onDelete}
            accessibilityRole="button"
          >
            <Text style={styles.deleteButtonText}>Excluir</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.paper,
    borderColor: COLORS.border,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
    padding: 14,
  },
  main: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  image: {
    backgroundColor: COLORS.pale,
    borderRadius: 10,
    height: 92,
    width: 78,
  },
  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    color: COLORS.ink,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 21,
  },
  status: {
    alignSelf: 'flex-start',
    backgroundColor: '#fce8e8',
    borderRadius: 20,
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 7,
    overflow: 'hidden',
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  reward: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 7,
  },
  description: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    justifyContent: 'center',
    marginTop: 14,
    minHeight: 44,
    paddingHorizontal: 12,
  },
  primaryButtonText: {
    color: COLORS.paper,
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: COLORS.pale,
    borderRadius: 10,
    flex: 1,
    minHeight: 42,
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    alignItems: 'center',
    borderColor: '#f0caca',
    borderRadius: 10,
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    minHeight: 42,
  },
  deleteButtonText: {
    color: COLORS.accent,
    fontSize: 14,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.65,
  },
});
