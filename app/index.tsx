import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { router } from "expo-router";
import {
  CalendarPlus,
  ChevronRight,
  CloudOff,
  FileText,
  Home,
  KeyRound,
  LogIn,
  Mail,
  MailCheck,
  ServerCrash,
  Shield,
  SearchX,
  Stethoscope,
  UserPlus,
  User,
  Video,
  Wrench,
} from "lucide-react-native";
import { Pressable, ScrollView, Text, View } from "react-native";

type ScreenItem = {
  title: string;
  description: string;
  route: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
};

type Section = {
  title: string;
  items: ScreenItem[];
};

const sections: Section[] = [
  {
    title: "Principais",
    items: [
      {
        title: "Home",
        description: "Tela inicial com busca e especialidades",
        route: "/(home)/home",
        icon: Home,
      },
      {
        title: "Encontrar Doutor",
        description: "Busca e seleção de médicos especialistas",
        route: "/(doctor)/find",
        icon: Stethoscope,
      },
      {
        title: "Perfil",
        description: "Perfil do usuário (convidado)",
        route: "/(home)/profile",
        icon: User,
      },
    ],
  },
  {
    title: "Autenticação",
    items: [
      {
        title: "Login",
        description: "Tela de login",
        route: "/(auth)/login",
        icon: LogIn,
      },
      {
        title: "Cadastro",
        description: "Tela de registro de novo usuário",
        route: "/(auth)/register",
        icon: UserPlus,
      },
      {
        title: "Esqueci minha senha",
        description: "Solicitação de redefinição de senha",
        route: "/(auth)/forgot-password",
        icon: KeyRound,
      },
      {
        title: "Verificação de e-mail",
        description: "Confirmação de envio de link",
        route: "/(auth)/email-verification",
        icon: MailCheck,
      },
      {
        title: "Redefinir senha",
        description: "Criação de nova senha",
        route: "/(auth)/reset-password",
        icon: Mail,
      },
    ],
  },
  {
    title: "Consultas",
    items: [
      {
        title: "Agendar consulta",
        description: "Fluxo de marcação de consulta",
        route: "/(appointment)/book",
        icon: CalendarPlus,
      },
      {
        title: "Teleconsulta",
        description: "Chamada de vídeo com o especialista",
        route: "/(appointment)/teleconsultation",
        icon: Video,
      },
    ],
  },
  {
    title: "Políticas",
    items: [
      {
        title: "Termos de uso",
        description: "Termos e condições",
        route: "/(policy)/terms",
        icon: FileText,
      },
      {
        title: "Política de privacidade",
        description: "Privacidade e tratamento de dados",
        route: "/(policy)/privacy",
        icon: Shield,
      },
    ],
  },
  {
    title: "Estados de erro",
    items: [
      {
        title: "Erro 404",
        description: "Página não encontrada",
        route: "/(status)/error-404",
        icon: SearchX,
      },
      {
        title: "Erro 500",
        description: "Erro interno do servidor",
        route: "/(status)/error-500",
        icon: ServerCrash,
      },
      {
        title: "Sem conexão",
        description: "Aplicativo offline",
        route: "/(status)/error-offline",
        icon: CloudOff,
      },
      {
        title: "Manutenção",
        description: "Sistema em manutenção",
        route: "/(status)/maintenance",
        icon: Wrench,
      },
    ],
  },
];

export default function DevMenuScreen() {
  const theme = useTheme();

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <View
        className="px-4 pb-5 pt-12"
        style={{
          backgroundColor: theme.surface,
          borderBottomColor: theme.border,
          borderBottomWidth: 1,
        }}
      >
        <View
          className="absolute left-0 right-0 top-0 h-1"
          style={{ backgroundColor: theme.primary }}
        />
        <Text
          className="text-3xl"
          style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
        >
          Medora — Demo
        </Text>
        <Text
          className="mt-1 text-sm"
          style={{ color: theme.textMuted, fontFamily: fonts.body }}
        >
          Acesso rápido a todas as telas implementadas
        </Text>
      </View>

      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {sections.map((section) => (
          <View key={section.title} className="mb-6">
            <Text
              className="mb-2 text-xs uppercase"
              style={{
                color: theme.textMuted,
                fontFamily: fonts.body,
                letterSpacing: 1,
              }}
            >
              {section.title}
            </Text>

            <View
              className="overflow-hidden rounded-2xl"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderWidth: 1,
              }}
            >
              {section.items.map((item, index) => {
                const Icon = item.icon;
                const isLast = index === section.items.length - 1;
                return (
                  <Pressable
                    key={item.route}
                    onPress={() => router.push(item.route as never)}
                    className="flex-row items-center px-4 py-3"
                    style={{
                      borderBottomColor: theme.border,
                      borderBottomWidth: isLast ? 0 : 1,
                    }}
                  >
                    <View
                      className="h-10 w-10 items-center justify-center rounded-full"
                      style={{ backgroundColor: theme.primarySubtle }}
                    >
                      <Icon size={18} color={theme.primary} />
                    </View>

                    <View className="ml-3 flex-1">
                      <Text
                        className="text-base"
                        style={{
                          color: theme.textPrimary,
                          fontFamily: fonts.heading,
                        }}
                      >
                        {item.title}
                      </Text>
                      <Text
                        className="mt-0.5 text-xs"
                        style={{
                          color: theme.textMuted,
                          fontFamily: fonts.body,
                        }}
                      >
                        {item.description}
                      </Text>
                    </View>

                    <ChevronRight size={18} color={theme.textMuted} />
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
