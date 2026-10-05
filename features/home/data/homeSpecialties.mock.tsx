import { router } from "expo-router";
import {
    Activity,
    Bone,
    Brain,
    Cross,
    Ear,
    Eye,
    Heart,
    HeartPulse,
    Scissors,
    ShieldPlus,
    Stethoscope,
    Thermometer,
} from "lucide-react-native";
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
