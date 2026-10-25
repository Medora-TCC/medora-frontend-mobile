export type Patient = {
  id: string;
  name: string;
  socialName?: string;
  email: string;
  avatarUri?: string;
  // "MM/yyyy"
  memberSince: string;
  // só dígitos; estrangeiro pode não ter
  cpf?: string;
  // "dd/MM/yyyy"
  birthDate: string;
  // só dígitos, com DDD
  phone: string;
  phone2?: string;
  cnsNumber?: string;
};

// o que o paciente pode mudar pelo perfil; e-mail, CPF e nascimento ficam com o cadastro
export type PatientProfileChanges = {
  name: string;
  socialName?: string;
  phone: string;
  phone2?: string;
};
