import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppProvider, useApp } from './src/utils/AppContext';
import { COLORS, FONTS, RADIUS } from './src/utils/theme';
import { Loading } from './src/components/UI';

import WelcomeScreen    from './src/screens/WelcomeScreen';
import HomeScreen       from './src/screens/HomeScreen';
import GamesScreen      from './src/screens/GamesScreen';
import ProfileScreen    from './src/screens/ProfileScreen';
import SettingsScreen   from './src/screens/SettingsScreen';
import DifficultyScreen from './src/screens/DifficultyScreen';
import ResultScreen     from './src/screens/ResultScreen';

import SudokuScreen     from './src/games/sudoku/SudokuScreen';
import Game2048Screen   from './src/games/puzzle2048/Game2048Screen';
import WordScreen       from './src/games/word/WordScreen';
import MemoryScreen     from './src/games/memory/MemoryScreen';
import TicTacToeScreen  from './src/games/tictactoe/TicTacToeScreen';
import Puzzle15Screen   from './src/games/puzzle15/Puzzle15Screen';
import WordSearchScreen from './src/games/wordsearch/WordSearchScreen';
import WordConnectScreen from './src/games/wordconnect/WordConnectScreen';
import MergeBlocksScreen from './src/games/mergeblocks/MergeBlocksScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

const TAB_ITEMS = [
  { name:'Home',     icon:'🏠', label:'Bosh sahifa' },
  { name:'Games',    icon:'🎮', label:"O'yinlar" },
  { name:'Profile',  icon:'👤', label:'Profil' },
  { name:'Settings', icon:'⚙️', label:'Sozlamalar' },
];

function CustomTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[tb.container, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {state.routes.map((route, i) => {
        const item = TAB_ITEMS[i];
        const focused = state.index === i;
        return (
          <TouchableOpacity key={route.key} style={[tb.tab, focused && tb.tabActive]}
            onPress={() => navigation.navigate(route.name)} activeOpacity={0.8}>
            <Text style={[tb.icon, focused && tb.iconActive]}>{item.icon}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const tb = StyleSheet.create({
  container: { flexDirection:'row', backgroundColor:COLORS.bgCard, borderTopWidth:1, borderTopColor:COLORS.border, paddingTop:8, paddingHorizontal:12, gap:8 },
  tab:       { flex:1, alignItems:'center', justifyContent:'center', paddingVertical:10, borderRadius:RADIUS.lg, backgroundColor:'transparent' },
  tabActive: { backgroundColor:COLORS.accentSoft },
  icon:      { fontSize:24, opacity:0.5 },
  iconActive:{ opacity:1 },
});

function MainTabs() {
  return (
    <Tab.Navigator tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{ headerShown:false }}>
      <Tab.Screen name="Home"     component={HomeScreen} />
      <Tab.Screen name="Games"    component={GamesScreen} />
      <Tab.Screen name="Profile"  component={ProfileScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { user, loading } = useApp();
  const [showWelcome, setShowWelcome] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      setShowWelcome(!user.nickname || user.firstTime===undefined);
      setChecked(true);
    }
  }, [loading, user]);

  if (loading || !checked) return <Loading />;
  if (showWelcome) return <WelcomeScreen onDone={() => setShowWelcome(false)} />;

  return (
    <Stack.Navigator screenOptions={{ headerShown:false, animation:'slide_from_right' }}>
      <Stack.Screen name="MainTabs"   component={MainTabs} />
      <Stack.Screen name="Difficulty" component={DifficultyScreen} />
      <Stack.Screen name="Sudoku"     component={SudokuScreen}    options={{ animation:'slide_from_bottom' }} />
      <Stack.Screen name="Game2048"   component={Game2048Screen}  options={{ animation:'slide_from_bottom' }} />
      <Stack.Screen name="Word"       component={WordScreen}      options={{ animation:'slide_from_bottom' }} />
      <Stack.Screen name="Memory"     component={MemoryScreen}    options={{ animation:'slide_from_bottom' }} />
      <Stack.Screen name="TicTacToe" component={TicTacToeScreen} options={{ animation:'slide_from_bottom' }} />
      <Stack.Screen name="Puzzle15"   component={Puzzle15Screen}  options={{ animation:'slide_from_bottom' }} />
      <Stack.Screen name="WordSearch" component={WordSearchScreen} options={{ animation:'slide_from_bottom' }} />
      <Stack.Screen name="WordConnect" component={WordConnectScreen} options={{ animation:'slide_from_bottom' }} />
      <Stack.Screen name="MergeBlocks" component={MergeBlocksScreen} options={{ animation:'slide_from_bottom' }} />
      <Stack.Screen name="Result"     component={ResultScreen}    options={{ animation:'fade' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <RootNavigator />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
