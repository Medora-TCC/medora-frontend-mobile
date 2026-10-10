import { router } from "expo-router";
import Activity from "lucide-react-native/icons/activity";
import Bone from "lucide-react-native/icons/bone";
import Brain from "lucide-react-native/icons/brain";
import Cross from "lucide-react-native/icons/cross";
import Ear from "lucide-react-native/icons/ear";
import Eye from "lucide-react-native/icons/eye";
import Heart from "lucide-react-native/icons/heart";
import HeartPulse from "lucide-react-native/icons/heart-pulse";
import Scissors from "lucide-react-native/icons/scissors";
import ShieldPlus from "lucide-react-native/icons/shield-plus";
import Stethoscope from "lucide-react-native/icons/stethoscope";
import Thermometer from "lucide-react-native/icons/thermometer";
import { SpecialtyItem } from "../types/SpecialtyItem";

// Mapeamento de especialidades da home para os nomes cadastrados no backend (já formatados)
const specialtyMapping: Record<string, string> = {
    cardiologista: "Cardiologia",
    // não existe no backend (psicólogo não é especialidade médica): a busca volta vazia
    psicologo: "Psicólogo",
    dermatologista: "Dermatologista",
    oftalmologista: "Oftalmologista",
    pediatra: "Pediatra",
    ortopedista: "Ortopedista e Traumatologista",
    ginecologista: "Ginecologista e Obstetra",
};

const goToDoctorList = (specialty: string) => {
    const mappedSpecialty = specialtyMapping[specialty];
    if (mappedSpecialty) {
        router.push({
            pathname: "/(doctor)/find",
            params: { specialty: mappedSpecialty },
        });
    } else {
        router.push("/(doctor)/find");
    }
};

export const HOME_SPECIALTIES_MOCK: SpecialtyItem[] = [
    {
        key: "cardiologista",
        title: "Cardiologia",
        icon: (color) => <HeartPulse size={20} color={color} />,
        onPress: () => goToDoctorList("cardiologista"),
    },
    {
        key: "psicologo",
        title: "Psicologia",
        icon: (color) => <Brain size={20} color={color} />,
        onPress: () => goToDoctorList("psicologo"),
    },
    {
        key: "dermatologista",
        title: "Dermatologia",
        icon: (color) => <ShieldPlus size={20} color={color} />,
        onPress: () => goToDoctorList("dermatologista"),
    },
    {
        key: "neurologista",
        title: "Neurologia",
        icon: (color) => <Activity size={20} color={color} />,
        onPress: () => goToDoctorList("neurologista"),
    },
    {
        key: "geral",
        title: "Clinica Geral",
        icon: (color) => <Cross size={20} color={color} />,
        onPress: () => goToDoctorList("geral"),
    },
    {
        key: "pediatra",
        title: "Pediatria",
        icon: (color) => <Stethoscope size={20} color={color} />,
        onPress: () => goToDoctorList("pediatra"),
    },
    {
        key: "ortopedista",
        title: "Ortopedia",
        icon: (color) => <Bone size={20} color={color} />,
        onPress: () => goToDoctorList("ortopedista"),
    },
    {
        key: "oftalmologista",
        title: "Oftalmologia",
        icon: (color) => <Eye size={20} color={color} />,
        onPress: () => goToDoctorList("oftalmologista"),
    },
    {
        key: "otorrino",
        title: "Otorrinolaringologia",
        icon: (color) => <Ear size={20} color={color} />,
        onPress: () => goToDoctorList("otorrino"),
    },
    {
        key: "ginecologista",
        title: "Ginecologia",
        icon: (color) => <Heart size={20} color={color} />,
        onPress: () => goToDoctorList("ginecologista"),
    },
    {
        key: "endocrinologista",
        title: "Endocrinologia",
        icon: (color) => <Thermometer size={20} color={color} />,
        onPress: () => goToDoctorList("endocrinologista"),
    },
    {
        key: "urologista",
        title: "Urologia",
        icon: (color) => <ShieldPlus size={20} color={color} />,
        onPress: () => goToDoctorList("urologista"),
    },
    {
        key: "cirurgiao",
        title: "Cirurgia Geral",
        icon: (color) => <Scissors size={20} color={color} />,
        onPress: () => goToDoctorList("cirurgiao"),
    },
];
