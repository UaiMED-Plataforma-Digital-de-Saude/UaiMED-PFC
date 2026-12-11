import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from './types';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import { CommonActions, getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { TouchableOpacity, View, Image, Text } from 'react-native';

// Importe as telas
import HomeScreen from '../screens/Main/HomeScreen';
import AgendamentoStack from './AgendamentoStack';
import PerfilScreen from '../screens/Main/PerfilScreen';
import MedicoAgendaScreen from '../screens/Main/MedicoAgendaScreen';
import ClinicDashboard from '../screens/Admin/ClinicDashboard';
import HelpScreen from '../screens/Main/HelpScreen';
import ArtigosListaScreen from '../screens/Main/ArtigosListaScreen';
import ArtigoDetalhesScreen from '../screens/Main/ArtigoDetalhesScreen';
import { isArticleAdmin } from '../utils/articleAdmin';
import AdminTabNavigator from './AdminTabNavigation';
import ConversasStack from './ConversasStack';
import MedicoHomeScreen from '../screens/Main/MedicoHomeScreen';
import MedicoAvaliacoesScreen from '../screens/Main/MedicoAvaliacoesScreen';
import MedicoDashboardScreen from '../screens/Main/MedicoDashboardScreen';
import MedicoContatosScreen from '../screens/Main/MedicoContatosScreen';
import MedicoDisponibilidadeScreen from '../screens/Main/MedicoDisponibilidadeScreen';
import MedicoConveniosScreen from '../screens/Main/MedicoConveniosScreen';
import ClinicaHomeScreen from '../screens/Main/ClinicaHomeScreen';
import ClinicaMedicosScreen from '../screens/Main/ClinicaMedicosScreen';
import { TipoUsuario } from '../types/usuario';

const Tab = createBottomTabNavigator<MainTabParamList>();

/**
 * Oculta um item da bottom tab bar sem removê-lo do navegador.
 */
const hiddenTab = { display: 'none' as const, width: 0, height: 0, overflow: 'hidden' as const };

/**
 * Navegador Principal com Abas (Bottom Tabs)
 */
const MainTabNavigator: React.FC = () => {
  const { user } = useAuth();

  // No logout, `user` vira null antes do RootStack terminar de desmontar a
  // rota "Main". Sem esse guard, a conta admin trocaria <AdminTabNavigator>
  // pelo Tab.Navigator padrão (outro conjunto de rotas) sob o mesmo estado
  // de navegação, o que dispara "Maximum update depth exceeded".
  if (!user) return null;

  if (isArticleAdmin(user)) return <AdminTabNavigator />;

  const isPaciente = user?.tipo === TipoUsuario.PACIENTE;
  const isMedico   = user?.tipo === TipoUsuario.MEDICO;
  const isClinica  = user?.tipo === TipoUsuario.CLINICA;

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route, navigation }) => ({
        tabBarActiveTintColor: '#4CAF50',
        tabBarInactiveTintColor: '#999',
        headerShown: true,
        headerTitleAlign: 'center',
        headerTitle: () => (
          <Image
            source={require('../assets/logo.png')}
            style={{ width: 100, height: 35 }}
            resizeMode="contain"
          />
        ),
        headerStyle: {
          backgroundColor: '#FFF',
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: '#EEE',
        },
        headerLeft: () => (
          <TouchableOpacity
            style={{ marginLeft: 16 }}
            onPress={() => {
              // Dispara um evento para abrir o menu na Home
              navigation?.navigate('Home', { openMenu: true });
            }}
          >
            <Ionicons name="menu" size={26} color="#333" />
          </TouchableOpacity>
        ),
        headerRight: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 16 }}>
            <TouchableOpacity
              onPress={() => {
                navigation?.navigate('Agendamentos', { screen: 'Busca' });
              }}
            >
              <Ionicons name="search-outline" size={26} color="#333" />
            </TouchableOpacity>
          </View>
        ),
        tabBarIcon: ({ color, size, focused }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Agendamentos': iconName = focused ? 'calendar' : 'calendar-outline';   break;
            case 'MedicoAgenda': iconName = focused ? 'calendar' : 'calendar-outline';   break;
            case 'ClinicDashboard': iconName = focused ? 'bar-chart' : 'bar-chart-outline'; break;
            case 'ClinicaMedicos': iconName = focused ? 'people' : 'people-outline'; break;
            case 'Conversas':    iconName = focused ? 'chatbubbles' : 'chatbubbles-outline'; break;
            case 'Perfil':       iconName = focused ? 'person' : 'person-outline';     break;
          }

          return <Ionicons name={iconName} size={route.name === 'Home' ? size + 10 : size} color={color} />;
        },
        tabBarLabel: route.name === 'Home' ? '' : route.name,
      })}
    >
      {/* Lado Esquerdo: Agendamentos / Agenda */}
      <Tab.Screen
        name="Agendamentos"
        component={AgendamentoStack}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.dispatch(
              CommonActions.navigate({
                name: 'Agendamentos',
                params: { screen: 'Busca' },
              })
            );
          },
        })}
        options={({ route, navigation }) => {
          const rotaAtiva = getFocusedRouteNameFromRoute(route) ?? 'Busca';

          // Estas telas têm header próprio (Stack verde ou interno) — oculta o Tab header
          const comHeaderProprio = [
            'Resultados', 'SelecaoHorario', 'SelecaoHorariosDia',
            'Confirmacao', 'Pagamento', 'Avaliacao', 'HistoricoAvaliacoes', 'ContatoProfissional',
          ];
          if (comHeaderProprio.includes(rotaAtiva)) {
            return { headerShown: false, tabBarItemStyle: isPaciente ? undefined : hiddenTab };
          }

          // Demais telas usam o Tab header com título e seta de voltar customizados
          const routeTitles: Record<string, string> = {
            MeusPagamentos: 'Meus Pagamentos',
            MinhasConsultas: 'Minhas Consultas',
            DetalhesMedico: 'Profissional',
            ClinicaPerfil: 'Clínica',
          };
          const showBack = rotaAtiva in routeTitles;
          return {
            title: routeTitles[rotaAtiva] ?? 'Consultas',
            tabBarItemStyle: isPaciente ? undefined : hiddenTab,
            headerLeft: showBack ? () => (
              <TouchableOpacity
                style={{ marginLeft: 16 }}
                onPress={() => navigation.navigate('Home' as any)}
              >
                <Ionicons name="arrow-back" size={24} color="#333" />
              </TouchableOpacity>
            ) : undefined,
          };
        }}
      />

      <Tab.Screen
        name="MedicoAgenda"
        component={MedicoAgendaScreen}
        options={{
          title: 'Agenda',
          tabBarItemStyle: isMedico ? undefined : hiddenTab,
        }}
      />

      <Tab.Screen
        name="MedicoAvaliacoes"
        component={MedicoAvaliacoesScreen}
        options={({ navigation }) => ({
          title: 'Minhas Avaliações',
          tabBarItemStyle: hiddenTab,
          headerRight: () => null,
          headerLeft: () => (
            <TouchableOpacity style={{ marginLeft: 16 }} onPress={() => navigation?.navigate('Home')}>
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
          ),
        })}
      />

      <Tab.Screen
        name="MedicoDashboard"
        component={MedicoDashboardScreen}
        options={({ navigation }) => ({
          title: 'Dashboard',
          tabBarItemStyle: hiddenTab,
          headerRight: () => null,
          headerLeft: () => (
            <TouchableOpacity style={{ marginLeft: 16 }} onPress={() => navigation?.navigate('Home')}>
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
          ),
        })}
      />

      <Tab.Screen
        name="MedicoContatos"
        component={MedicoContatosScreen}
        options={({ navigation }) => ({
          title: 'Contatos',
          tabBarItemStyle: hiddenTab,
          headerRight: () => null,
          headerLeft: () => (
            <TouchableOpacity style={{ marginLeft: 16 }} onPress={() => navigation?.navigate('Home')}>
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
          ),
        })}
      />

      <Tab.Screen
        name="MedicoDisponibilidade"
        component={MedicoDisponibilidadeScreen}
        options={({ navigation }) => ({
          title: 'Horários de Atendimento',
          tabBarItemStyle: hiddenTab,
          headerRight: () => null,
          headerLeft: () => (
            <TouchableOpacity style={{ marginLeft: 16 }} onPress={() => navigation?.navigate('Perfil')}>
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
          ),
        })}
      />

      <Tab.Screen
        name="MedicoConvenios"
        component={MedicoConveniosScreen}
        options={({ navigation }) => ({
          title: 'Convênios Aceitos',
          tabBarItemStyle: hiddenTab,
          headerRight: () => null,
          headerLeft: () => (
            <TouchableOpacity style={{ marginLeft: 16 }} onPress={() => navigation?.navigate('Perfil')}>
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
          ),
        })}
      />

      <Tab.Screen
        name="ClinicDashboard"
        component={ClinicDashboard}
        options={{
          title: 'Gestão',
          tabBarItemStyle: isClinica ? undefined : hiddenTab,
        }}
      />

      <Tab.Screen
        name="ClinicaMedicos"
        component={ClinicaMedicosScreen}
        options={({ navigation }) => ({
          title: 'Equipe Médica',
          tabBarItemStyle: hiddenTab,
          headerRight: () => null,
          headerLeft: () => (
            <TouchableOpacity style={{ marginLeft: 16 }} onPress={() => navigation?.navigate('Home')}>
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
          ),
        })}
      />

      {/* CENTRO: HOME */}
      <Tab.Screen
        name="Home"
        component={isMedico ? MedicoHomeScreen : isClinica ? ClinicaHomeScreen : HomeScreen}
        options={{
          title: 'UaiMED',
          headerTitle: () => {
            const firstName = user?.nome ? user.nome.split(' ')[0] : 'Usuário';
            return (
              <Text style={{ fontSize: 18, fontWeight: '700', color: '#333' }}>
                Olá, {firstName}!
              </Text>
            );
          }
        }}
      />

      {/* Conversas — header principal com voltar; oculta quando estiver no chat */}
      <Tab.Screen
        name="Conversas"
        component={ConversasStack}
        options={({ route, navigation }) => {
          const rotaAtiva = getFocusedRouteNameFromRoute(route) ?? 'ConversasLista';
          const noChat = rotaAtiva === 'ConversaDetalhe';
          return {
            tabBarItemStyle: hiddenTab,
            headerShown: !noChat,
            title: 'Conversas',
            headerLeft: () => (
              <TouchableOpacity
                style={{ marginLeft: 16 }}
                onPress={() => navigation.navigate('Home')}
              >
                <Ionicons name="arrow-back" size={24} color="#333" />
              </TouchableOpacity>
            ),
          };
        }}
      />

      {/* Perfil */}
      <Tab.Screen
        name="Perfil"
        component={PerfilScreen}
        options={{ title: 'Meu Perfil' }}
      />

      {/* Ajuda — header principal com voltar */}
      <Tab.Screen
        name="Ajuda"
        component={HelpScreen}
        options={({ navigation }) => ({
          title: 'Ajuda e Suporte',
          tabBarItemStyle: hiddenTab,
          headerLeft: () => (
            <TouchableOpacity
              style={{ marginLeft: 16 }}
              onPress={() => navigation.navigate('Home')}
            >
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
          ),
        })}
      />

      <Tab.Screen
        name="Artigos"
        component={ArtigosListaScreen}
        options={({ navigation }) => ({
          title: 'Artigos de Saúde',
          tabBarItemStyle: hiddenTab,
          headerLeft: () => (
            <TouchableOpacity
              style={{ marginLeft: 16 }}
              onPress={() => navigation.navigate('Home')}
            >
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
          ),
        })}
      />

      <Tab.Screen
        name="ArtigoDetalhes"
        component={ArtigoDetalhesScreen}
        options={({ navigation }) => ({
          title: 'Artigo',
          tabBarItemStyle: hiddenTab,
          headerLeft: () => (
            <TouchableOpacity
              style={{ marginLeft: 16 }}
              onPress={() => navigation.navigate('Home')}
            >
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
          ),
        })}
      />

    </Tab.Navigator>
  );
};

export default MainTabNavigator;
