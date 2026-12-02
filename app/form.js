import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { api, getErrorMessage } from '../services/api';

const STATUSES = ['Em aberto', 'Prioritário', 'Arquivado'];
const COLORS = {
  background: '#f7f8fb',
  ink: '#18212f',
  muted: '#667085',
  accent: '#a32020',
  white: '#ffffff',
  border: '#dce1e8',
};

const EMPTY_FORM = {
  fbiUid: '',
  titulo: '',
  descricao: '',
  recompensa: '',
  imagemUrl: '',
  statusInvestigacao: 'Em aberto',
  observacoesUsuario: '',
};

export default function CaseFormScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const editId = Array.isArray(id) ? id[0] : id;
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(Boolean(editId));
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!editId) {
      return;
    }

    let active = true;
    api.getWanted(editId)
      .then((item) => {
        if (active) {
          setForm({
            ...EMPTY_FORM,
            ...item,
          });
        }
      })
      .catch((error) => {
        if (active) {
          setLoadError(getErrorMessage(error));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [editId]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = async () => {
    const title = form.titulo.trim();
    if (!title) {
      Alert.alert('Título obrigatório', 'Informe o título do caso para continuar.');
      return;
    }

    const payload = {
      fbiUid: form.fbiUid || '',
      titulo: title,
      descricao: form.descricao.trim(),
      recompensa: form.recompensa.trim(),
      imagemUrl: form.imagemUrl.trim(),
      statusInvestigacao: form.statusInvestigacao,
      observacoesUsuario: form.observacoesUsuario.trim(),
    };

    setSaving(true);
    try {
      if (editId) {
        await api.updateWanted(editId, payload);
      } else {
        await api.createWanted(payload);
      }

      Alert.alert(
        'Sucesso',
        editId ? 'O caso foi atualizado.' : 'O caso foi cadastrado.',
        [{ text: 'OK', onPress: () => router.replace('/(tabs)') }],
      );
    } catch (error) {
      Alert.alert('Não foi possível salvar', getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={COLORS.accent} size="large" />
        <Text style={styles.helper}>Carregando caso...</Text>
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{loadError}</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>{editId ? 'Editar caso' : 'Novo caso'}</Text>
        <Text style={styles.helper}>Preencha os detalhes da investigação.</Text>

        <Text style={styles.label}>Título *</Text>
        <TextInput
          value={form.titulo}
          onChangeText={(value) => updateField('titulo', value)}
          placeholder="Nome ou título do caso"
          placeholderTextColor="#98a2b3"
          style={styles.input}
          maxLength={200}
          returnKeyType="next"
        />

        <Text style={styles.label}>Descrição</Text>
        <TextInput
          value={form.descricao}
          onChangeText={(value) => updateField('descricao', value)}
          placeholder="Detalhes do caso"
          placeholderTextColor="#98a2b3"
          style={[styles.input, styles.multiline]}
          multiline
          textAlignVertical="top"
        />

        <Text style={styles.label}>Recompensa</Text>
        <TextInput
          value={form.recompensa}
          onChangeText={(value) => updateField('recompensa', value)}
          placeholder="Ex.: Até US$ 10.000"
          placeholderTextColor="#98a2b3"
          style={styles.input}
        />

        <Text style={styles.label}>URL da imagem</Text>
        <TextInput
          value={form.imagemUrl}
          onChangeText={(value) => updateField('imagemUrl', value)}
          placeholder="https://..."
          placeholderTextColor="#98a2b3"
          style={styles.input}
          autoCapitalize="none"
          keyboardType="url"
        />

        <Text style={styles.label}>Status da investigação</Text>
        <View style={styles.statusRow}>
          {STATUSES.map((status) => {
            const selected = form.statusInvestigacao === status;
            return (
              <TouchableOpacity
                key={status}
                style={[styles.statusOption, selected && styles.selectedStatus]}
                onPress={() => updateField('statusInvestigacao', status)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <Text style={[styles.statusText, selected && styles.selectedStatusText]}>
                  {status}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>Observações</Text>
        <TextInput
          value={form.observacoesUsuario}
          onChangeText={(value) => updateField('observacoesUsuario', value)}
          placeholder="Anotações internas"
          placeholderTextColor="#98a2b3"
          style={[styles.input, styles.multiline]}
          multiline
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={[styles.submitButton, saving && styles.disabledButton]}
          onPress={submit}
          disabled={saving}
          accessibilityRole="button"
        >
          {saving ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.submitText}>
              {editId ? 'Salvar alterações' : 'Cadastrar caso'}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: COLORS.background,
    flex: 1,
  },
  content: {
    paddingBottom: 36,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  heading: {
    color: COLORS.ink,
    fontSize: 23,
    fontWeight: '800',
  },
  helper: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 18,
    marginTop: 6,
  },
  label: {
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 7,
    marginTop: 12,
  },
  input: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.border,
    borderRadius: 10,
    borderWidth: 1,
    color: COLORS.ink,
    fontSize: 15,
    minHeight: 48,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  multiline: {
    minHeight: 92,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusOption: {
    borderColor: COLORS.border,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  selectedStatus: {
    backgroundColor: '#fce8e8',
    borderColor: COLORS.accent,
  },
  statusText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  selectedStatusText: {
    color: COLORS.accent,
  },
  submitButton: {
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    borderRadius: 11,
    justifyContent: 'center',
    marginTop: 24,
    minHeight: 50,
  },
  submitText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.7,
  },
  center: {
    alignItems: 'center',
    backgroundColor: COLORS.background,
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  error: {
    color: COLORS.accent,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
});
