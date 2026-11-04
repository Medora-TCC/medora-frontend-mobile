import { Tabs } from "expo-router";

// As quatro telas da barra de baixo: trocam na hora e não empilham.
// A barra é a HomeBottomNav de cada tela, então a do navegador fica escondida.
export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="firstRoute"
      tabBar={() => null}
      screenOptions={{ headerShown: false, animation: "none" }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="find" />
      <Tabs.Screen name="list" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
