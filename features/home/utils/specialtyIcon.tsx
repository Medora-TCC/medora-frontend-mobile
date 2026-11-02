import { LucideIcon } from "lucide-react-native";
import Accessibility from "lucide-react-native/icons/accessibility";
import Activity from "lucide-react-native/icons/activity";
import Ambulance from "lucide-react-native/icons/ambulance";
import Apple from "lucide-react-native/icons/apple";
import Baby from "lucide-react-native/icons/baby";
import Bandage from "lucide-react-native/icons/bandage";
import Bean from "lucide-react-native/icons/bean";
import Bone from "lucide-react-native/icons/bone";
import Brain from "lucide-react-native/icons/brain";
import BrainCircuit from "lucide-react-native/icons/brain-circuit";
import BrainCog from "lucide-react-native/icons/brain-cog";
import Cross from "lucide-react-native/icons/cross";
import Dna from "lucide-react-native/icons/dna";
import Droplet from "lucide-react-native/icons/droplet";
import Droplets from "lucide-react-native/icons/droplets";
import Dumbbell from "lucide-react-native/icons/dumbbell";
import Ear from "lucide-react-native/icons/ear";
import Eye from "lucide-react-native/icons/eye";
import FlaskConical from "lucide-react-native/icons/flask-conical";
import Flower from "lucide-react-native/icons/flower";
import Hand from "lucide-react-native/icons/hand";
import HandHeart from "lucide-react-native/icons/hand-heart";
import HandHelping from "lucide-react-native/icons/hand-helping";
import HardHat from "lucide-react-native/icons/hard-hat";
import HeartPulse from "lucide-react-native/icons/heart-pulse";
import HousePlus from "lucide-react-native/icons/house-plus";
import MessageCircleHeart from "lucide-react-native/icons/message-circle-heart";
import Microscope from "lucide-react-native/icons/microscope";
import Ribbon from "lucide-react-native/icons/ribbon";
import Salad from "lucide-react-native/icons/salad";
import ScanFace from "lucide-react-native/icons/scan-face";
import ScanLine from "lucide-react-native/icons/scan-line";
import Scissors from "lucide-react-native/icons/scissors";
import ScissorsLineDashed from "lucide-react-native/icons/scissors-line-dashed";
import ShieldPlus from "lucide-react-native/icons/shield-plus";
import Stethoscope from "lucide-react-native/icons/stethoscope";
import Syringe from "lucide-react-native/icons/syringe";
import Utensils from "lucide-react-native/icons/utensils";
import Venus from "lucide-react-native/icons/venus";
import Virus from "lucide-react-native/icons/virus";
import Waypoints from "lucide-react-native/icons/waypoints";
import Wind from "lucide-react-native/icons/wind";

// A ordem importa: o prefixo mais específico vem antes do mais geral (neurocirurg antes de neuro).
// Um ícone só se repete em sinônimos da mesma especialidade (angio e cirurgia vasc).
const ICONS: [string, LucideIcon][] = [
    ["cardio", HeartPulse],
    ["psiq", Brain],
    ["psic", MessageCircleHeart],
    ["neurocirurg", BrainCog],
    ["neuro", BrainCircuit],
    ["clinic", Stethoscope],
    ["pediat", Baby],
    ["derma", ScanFace],
    ["ortop", Bone],
    ["oftalm", Eye],
    ["otorrino", Ear],
    ["ginec", Venus],
    ["obstet", HandHeart],
    ["urolog", Droplets],
    ["nefro", Bean],
    ["endocrin", FlaskConical],
    ["gastro", Utensils],
    ["nutri", Apple],
    ["nutro", Salad],
    ["onco", Ribbon],
    ["pneumo", Wind],
    ["reumat", Hand],
    ["geriat", HandHelping],
    ["infecto", Virus],
    ["alerg", Flower],
    ["imuno", ShieldPlus],
    ["hemat", Droplet],
    ["radiolog", ScanLine],
    ["anest", Syringe],
    ["genet", Dna],
    ["patolog", Microscope],
    ["fisiat", Accessibility],
    ["angio", Waypoints],
    ["cirurgia vasc", Waypoints],
    ["cirurgia plast", ScissorsLineDashed],
    ["cirurgia pediat", Bandage],
    ["cirurg", Scissors],
    ["intensiv", Activity],
    ["medicina intensiva", Activity],
    ["medicina de familia", HousePlus],
    ["medicina do trabalho", HardHat],
    ["medicina do esporte", Dumbbell],
    ["medicina de emergencia", Ambulance],
];

// O banco mistura especialidade e profissão ("Cirurgião Geral", "Medico de Família")
const normalize = (text: string) =>
    text
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/^cirurgiao/, "cirurgia")
        .replace(/^medico/, "medicina");

export const specialtyIcon = (name: string): LucideIcon => {
    const normalized = normalize(name);
    return ICONS.find(([prefix]) => normalized.startsWith(prefix))?.[1] ?? Cross;
};

// Hífen opcional entre vogal e sílaba seguinte: só aparece quando a palavra não cabe na linha.
// Palavras curtas ficam de fora para quebrarem no espaço ("Cirurgião / Pediátrico").
export const hyphenateSpecialty = (name: string) =>
    name.replace(/[a-zà-ú]{12,}/gi, (word) =>
        // nunca depois da primeira letra ("I-munologista")
        word.replace(/(?<=[a-zà-ú][aeiouáàâãéêíóôõú])(?=[bcdfgjklmnpqrstvxz][aeiouáàâãéêíóôõú])/gi, "\u00AD"),
    );
