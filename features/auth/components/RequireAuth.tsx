import { useTheme } from "@/providers/ThemeProvider";
import { Loading } from "@/shared/components/Loading";
import { Redirect } from "expo-router";
import { PropsWithChildren } from "react";
import { View } from "react-native";
import { useAuth } from "../hooks/useAuth";

export const RequireAuth = ({ children }: PropsWithChildren) => {
  const { status } = useAuth();
  const theme = useTheme();

  if (status === "loading") {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: theme.surfaceAlt }}
      >
        <Loading />
      </View>
    );
  }

  if (status === "unauthenticated") {
    return <Redirect href="/(auth)/login" />;
  }

  return <>{children}</>;
};
