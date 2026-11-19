import { useTheme } from "@/providers/ThemeProvider";
import { Loading } from "@/shared/components/Loading";
import { fonts } from "@/shared/theme/constants/fonts";
import { useFocusEffect, useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useCallback, useEffect, useRef, useState } from "react";
import { Animated, BackHandler, Easing, Platform, Pressable, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, ScrollView, usePanGesture } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ConsultationTypesSection } from "../components/ConsultationTypesSection";
import { DoctorAboutSection } from "../components/DoctorAboutSection";
import { DoctorDocumentsSection } from "../components/DoctorDocumentsSection";
import { DoctorEducationSection } from "../components/DoctorEducationSection";
import { DoctorExperienceSection } from "../components/DoctorExperienceSection";
import { DoctorInfoCard } from "../components/DoctorInfoCard";
import { DoctorLanguagesSection } from "../components/DoctorLanguagesSection";
import { DoctorSpecialtiesSection } from "../components/DoctorSpecialtiesSection";
import { SuggestedDoctors } from "../components/SuggestedDoctors";
import { useDoctorDetail } from "../hooks/useDoctorDetail";
import { useDoctors } from "../hooks/useDoctors";
import { Doctor } from "../types/doctor";

// espaço da tela anterior que continua aparecendo acima da folha
const SHEET_TOP_GAP = 40;
// arrastar mais que isso (ou soltar rápido para baixo) fecha a folha
const CLOSE_DISTANCE = 120;
const CLOSE_VELOCITY = 1200;
// altura da alça: arrastar por ela desce a folha mesmo com o conteúdo rolado
const HANDLE_HEIGHT = 40;
const OPEN_DURATION = 280;
const CLOSE_DURATION = 220;
const useNativeDriver = Platform.OS !== "web";

// o perfil sobe como uma folha que cobre quase toda a tela; tocar fora ou na alça fecha
export const DoctorDetailScreen = () => {
    const theme = useTheme();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { t } = useTranslation("doctor");
    const params = useLocalSearchParams<{ id?: string }>();

    const { doctor, status, reload, toggleFavorite } = useDoctorDetail(params.id);
    // lista usada só para as sugestões; se falhar, a seção simplesmente não aparece
    const { doctors } = useDoctors();

    // o primeiro perfil sobe de baixo; os abertos pelas sugestões entram pelo lado (animação da pilha)
    const navigation = useNavigation();
    const [isFirst] = useState(() => navigation.getState()?.index === 0);

    // arrastar para baixo: pela alça a qualquer momento, pelo conteúdo só com a rolagem no topo
    const { height } = useWindowDimensions();
    // começa fora da tela e sobe; o fundo acompanha, escurecendo aos poucos (o inverso de fechar)
    const [translateY] = useState(() => new Animated.Value(isFirst ? height : 0));

    useEffect(() => {
        if (!isFirst) return;
        Animated.timing(translateY, {
            toValue: 0,
            duration: OPEN_DURATION,
            easing: Easing.out(Easing.cubic),
            useNativeDriver,
        }).start();
    }, [isFirst, translateY]);

    const closing = useRef(false);
    // desce a folha e clareia o fundo antes de sair; a navegação não anima este modal
    const close = useCallback(() => {
        if (!isFirst) {
            router.back();
            return;
        }
        if (closing.current) return;
        closing.current = true;
        Animated.timing(translateY, {
            toValue: height,
            duration: CLOSE_DURATION,
            easing: Easing.in(Easing.cubic),
            useNativeDriver,
        }).start(() => router.back());
    }, [height, isFirst, router, translateY]);

    // botão voltar do Android fecha do mesmo jeito
    useFocusEffect(
        useCallback(() => {
            const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
                close();
                return true;
            });
            return () => subscription.remove();
        }, [close]),
    );
    // posição da rolagem lida pelo gesto, sem re-render a cada rolada
    const atTop = useRef(true);
    // ponto do arrasto em que a folha começou a descer (null: ainda está rolando o conteúdo)
    const anchor = useRef<number | null>(null);
    const backdropOpacity = translateY.interpolate({ inputRange: [0, height], outputRange: [1, 0], extrapolate: "clamp" });

    const settle = (dy: number, vy: number) => {
        if (dy > CLOSE_DISTANCE || vy > CLOSE_VELOCITY) {
            closing.current = true;
            Animated.timing(translateY, { toValue: height, duration: 180, useNativeDriver }).start(() => router.back());
        } else {
            Animated.spring(translateY, { toValue: 0, bounciness: 4, useNativeDriver }).start();
        }
    };

    // Roda junto com a rolagem: enquanto o conteúdo ainda sobe, ele rola; quando chega no topo,
    // o mesmo arrasto passa a descer a folha, que fecha se passar do limite ou for solta rápido.
    const pan = usePanGesture({
        runOnJS: true,
        activeOffsetY: 8,
        failOffsetX: [-20, 20],
        onBegin: (event) => {
            anchor.current = event.y <= HANDLE_HEIGHT || atTop.current ? 0 : null;
        },
        onUpdate: (event) => {
            if (anchor.current === null) {
                if (!atTop.current) return;
                anchor.current = event.translationY;
            }
            translateY.setValue(Math.max(0, event.translationY - anchor.current));
        },
        onDeactivate: (event) => {
            if (anchor.current === null) return;
            const dy = event.translationY - anchor.current;
            anchor.current = null;
            settle(dy, event.canceled ? 0 : event.velocityY);
        },
        // gesto interrompido: a folha volta para o lugar
        onFinalize: () => {
            if (anchor.current === null) return;
            anchor.current = null;
            settle(0, 0);
        },
    });

    const handleSelectDoctor = (selectedDoctor: Doctor) => {
        router.push({ pathname: "/(doctor)/[id]", params: { id: selectedDoctor.id } } as never);
    };

    const handleScheduleConsultation = () => {
        if (!doctor) return;
        // a folha do médico dá lugar ao agendamento: aberto por cima dela ele viraria modal, e no modal o
        // teclado cobria os campos do cartão; voltar do agendamento abre a folha de novo (fromDoctor)
        router.replace({
            pathname: "/(appointment)/book",
            params: {
                doctorId: doctor.id,
                doctorName: doctor.name,
                doctorSpecialty: doctor.specialty,
                price: doctor.teleconsultationPrice,
                fromDoctor: "1",
            },
        });
    };

    const profile = doctor?.profile;

    return (
        <View className="flex-1">
            <Animated.View
                pointerEvents="none"
                className="absolute inset-0"
                style={{ backgroundColor: theme.overlayBackdrop, opacity: backdropOpacity }}
            />
            <Pressable
                className="absolute inset-0"
                onPress={close}
                accessibilityRole="button"
                accessibilityLabel={t("common:a11y.close")}
            />

            <GestureDetector gesture={pan}>
            <Animated.View
                className="flex-1 rounded-t-3xl overflow-hidden"
                style={{
                    marginTop: insets.top + SHEET_TOP_GAP,
                    backgroundColor: theme.surface,
                    transform: [{ translateY }],
                }}
            >
                <Pressable
                    onPress={close}
                    accessibilityRole="button"
                    accessibilityLabel={t("common:a11y.close")}
                    className="items-center pt-3 pb-4"
                >
                    <View className="h-1.5 w-12 rounded-full" style={{ backgroundColor: theme.borderHover }} />
                </Pressable>

                {status !== "ready" || !doctor ? (
                    <View className="flex-1 items-center justify-center px-6">
                        {status === "loading" ? (
                            <Loading />
                        ) : (
                            <>
                                <Text className="text-sm text-center" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
                                    {t(status === "notFound" ? "notFound" : "loadError")}
                                </Text>
                                <Pressable onPress={status === "notFound" ? close : reload} className="mt-2 py-2">
                                    <Text className="text-sm" style={{ color: theme.primary, fontFamily: fonts.body }}>
                                        {t(status === "notFound" ? "back" : "retry")}
                                    </Text>
                                </Pressable>
                            </>
                        )}
                    </View>
                ) : (
                    <ScrollView
                        simultaneousWith={pan}
                        bounces={false}
                        overScrollMode="never"
                        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
                        scrollEventThrottle={16}
                        onScroll={(event) => {
                            atTop.current = event.nativeEvent.contentOffset.y <= 0;
                        }}
                    >
                        <DoctorInfoCard doctor={doctor} onSchedule={handleScheduleConsultation} onToggleFavorite={toggleFavorite} />

                        <DoctorSpecialtiesSection specialties={profile?.specialties ?? []} />
                        <DoctorAboutSection bio={profile?.bio} />
                        <DoctorEducationSection educations={profile?.educations ?? []} />
                        <DoctorExperienceSection experiences={profile?.experiences ?? []} />
                        <DoctorLanguagesSection languages={profile?.languages ?? []} />
                        <ConsultationTypesSection doctor={doctor} />
                        <DoctorDocumentsSection profile={profile} />

                        <SuggestedDoctors currentDoctor={doctor} allDoctors={doctors} onSelectDoctor={handleSelectDoctor} />
                    </ScrollView>
                )}
            </Animated.View>
            </GestureDetector>
        </View>
    );
};
