import { useTheme } from "@/providers/ThemeProvider";
import { Loading } from "@/shared/components/Loading";
import { PillTabs } from "@/shared/components/PillTabs";
import { fonts } from "@/shared/theme/constants/fonts";
import CreditCard from "lucide-react-native/icons/credit-card";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePaymentsHistory } from "../../hooks/usePaymentsHistory";
import { PaymentListItem } from "../components/PaymentListItem";
import { ScreenHeader } from "@/shared/components/ScreenHeader";

type PeriodKey = "all" | "last30" | "last90" | "year";

const filterByPeriod = (isoDate: string, period: PeriodKey, now = new Date()) => {
  if (period === "all") return true;
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return false;

  if (period === "year") {
    return date.getFullYear() === now.getFullYear();
  }

  const days = period === "last30" ? 30 : 90;
  const cutoff = new Date(now);
  cutoff.setDate(now.getDate() - days);
  return date >= cutoff;
};

export const PaymentsHistoryScreen = () => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation("profile");
  const [period, setPeriod] = useState<PeriodKey>("all");
  const { payments, status, reload, refresh, refreshing } = usePaymentsHistory();

  const filtered = useMemo(
    () => payments.filter((p) => filterByPeriod(p.date, period)),
    [payments, period]
  );

  return (
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <ScreenHeader title={t("payments.title")} />

      <View
        className="px-4 py-3"
        style={{ backgroundColor: theme.surface, borderBottomColor: theme.border, borderBottomWidth: 1 }}
      >
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <PillTabs<PeriodKey>
            value={period}
            onChange={setPeriod}
            tabs={[
              { key: "all", label: t("payments.filters.all") },
              { key: "last30", label: t("payments.filters.last30") },
              { key: "last90", label: t("payments.filters.last90") },
              { key: "year", label: t("payments.filters.year") },
            ]}
          />
        </ScrollView>
      </View>

      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.primary} colors={[theme.primary]} />
        }
      >
        {status === "loading" && payments.length === 0 ? (
          <View className="items-center justify-center py-16">
            <Loading />
          </View>
        ) : status === "error" ? (
          <View className="items-center justify-center py-16">
            <Text
              className="text-sm text-center"
              style={{ color: theme.textSecondary, fontFamily: fonts.body }}
            >
              {t("payments.loadError")}
            </Text>
            <Pressable onPress={reload} className="mt-2 py-2">
              <Text className="text-sm" style={{ color: theme.primary, fontFamily: fonts.body }}>
                {t("payments.retry")}
              </Text>
            </Pressable>
          </View>
        ) : filtered.length === 0 ? (
          <View className="items-center justify-center pt-16 px-6">
            <View
              className="h-14 w-14 items-center justify-center rounded-full"
              style={{ backgroundColor: theme.surfaceRaised }}
            >
              <CreditCard size={28} color={theme.textMuted} />
            </View>
            <Text
              className="mt-4 text-lg text-center"
              style={{ color: theme.textPrimary, fontFamily: fonts.headingSemiBold }}
            >
              {t("payments.empty.title")}
            </Text>
            <Text
              className="mt-2 text-sm text-center"
              style={{ color: theme.textSecondary, fontFamily: fonts.body }}
            >
              {t("payments.empty.description")}
            </Text>
          </View>
        ) : (
          filtered.map((payment) => (
            <PaymentListItem key={payment.id} payment={payment} />
          ))
        )}
      </ScrollView>
    </View>
  );
};
