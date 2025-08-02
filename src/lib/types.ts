export interface PersonalDetails {
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  summary: string;
  profilePicture?: string;
  jobTitle: string;
}

export interface Experience {
  id: string;
  title: string;
  company: string;
  dates: string;
  location: string;
  description: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  dates: string;
  description: string;
}

export interface AwardOrCertification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  description: string;
}

export interface ResumeData {
  personalDetails: PersonalDetails;
  experience: Experience[];
  education: Education[];
  skills: string[];
  awardsAndCertifications: AwardOrCertification[];
  template: 'modern' | 'classic' | 'creative' | 'minimalist' | 'technical' | 'academic' | 'visual' | 'functional';
}
