import { Tabs } from 'expo-router';
import React,{useState,useEffect} from 'react';
import {View,Text,StyleSheet} from 'react-native';
import { TabBarIcon } from '@/components/navigation/TabBarIcon';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import LottieView from 'lottie-react-native';

export default function TabLayout() {
  const colorScheme = useColorScheme();
   const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000); // duração da animação

    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return (
      <View style={styles.splashContainer}>
        <LottieView
          source={require('../assets/animations/list.json')}
          autoPlay
          loop={false}
          style={{ width: 200, height: 200 }}
        />
        <Text style={styles.splashText}>Lix</Text>
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          backgroundColor: 'red', // Cor de fundo da barra dos ícones
        },
        tabBarActiveTintColor: 'white', // Cor dos ícones quando ativos
        tabBarInactiveTintColor: 'gray', // Cor dos ícones quando inativos
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name={focused ? 'home' : 'home-outline'} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Add',
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name={focused ? 'add' : 'add-outline'} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="sobre"
        options={{
          title: 'Sobre',
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name={focused ? 'information-circle' : 'information-circle-outline'} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: "#fff", // ou qualquer cor de fundo da splash
    justifyContent: "center",
    alignItems: "center",
  },
    splashText: {
    marginTop: 20,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#BB0F0F', 
  },
});