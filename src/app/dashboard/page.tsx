
"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import type { ResumeData } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { useToast } from "@/hooks/use-toast"
import { importLinkedInProfile } from '@/ai/flows/import-linkedin-profile';
import { suggestSkills } from '@/ai/flows/suggest-skills';
import { PlusCircle, Trash2, User, Briefcase, GraduationCap, Sparkles, Wand2, Linkedin, Share2, Eye, Code, Loader2, FileText, Download, Trophy, Star, ChevronDown, FileCode, LogOut, FileImage, Facebook } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';


const initialResumeData: ResumeData = {
  personalDetails: {
    name: 'John Doe',
    jobTitle: 'Software Engineer',
    email: 'john.doe@example.com',
    phone: '123-456-7890',
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/johndoe',
    summary: 'Innovative and deadline-driven Software Engineer with 5+ years of experience designing and developing user-centered digital/print marketing material from initial concept to final, polished deliverable.',
    profilePicture: "https://placehold.co/150x150.png"
  },
  experience: [
    { id: 'exp1', title: 'Senior Software Engineer', company: 'Tech Corp', dates: '2020 - Present', location: 'New York, NY', description: '- Led a team of 5 engineers in developing a new cloud-native platform.\\n- Improved application performance by 30%.' },
    { id: 'exp2', title: 'Software Engineer', company: 'Innovate LLC', dates: '2018 - 2020', location: 'Austin, TX', description: '- Developed and maintained microservices for the core product.\\n- Participated in the full software development lifecycle.' }
  ],
  education: [
    { id: 'edu1', school: 'University of Technology', degree: 'M.S. in Computer Science', dates: '2016 - 2018', description: '- Graduated with honors.\\n- Thesis on machine learning algorithms.' },
  ],
  skills: ['JavaScript', 'React', 'Node.js', 'TypeScript', 'Cloud Computing', 'CI/CD'],
  awardsAndCertifications: [
      { id: 'award1', name: 'Cloud Certified Professional', issuer: 'Google Cloud', date: '2022', description: 'Certified in architecting and managing solutions on Google Cloud.'}
  ],
  template: 'modern',
};

// A simple SVG for WhatsApp as it's not in lucide-react
const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
);


export default function DashboardPage() {
    const [resume, setResume] = useState<ResumeData>(initialResumeData);
    const [view, setView] = useState<'editor' | 'preview'>('editor');
    const [loading, setLoading] = useState({ linkedIn: false, skills: false, download: false, auth: true });
    const [linkedInUrl, setLinkedInUrl] = useState('');
    const [suggestedSkills, setSuggestedSkills] = useState<string[]>([]);
    const { toast } = useToast();
    const previewRef = useRef<HTMLDivElement>(null);
    const hasFetchedSkills = useRef(false);
    const router = useRouter();

     useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                setLoading(prev => ({ ...prev, auth: false }));
            } else {
                router.push('/login');
            }
        });
        return () => unsubscribe();
    }, [router]);

    const handleDownloadPdf = async () => {
        const previewElement = previewRef.current;
        if (!previewElement) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not find resume preview to download.' });
            return;
        }

        setLoading(prev => ({ ...prev, download: true }));

        try {
            // Create a temporary, clean container for rendering
            const container = document.createElement('div');
            container.style.position = 'absolute';
            container.style.left = '-9999px';
            // The content to be captured should be clean and not affected by external styles
            container.innerHTML = `<div class="p-8 bg-white text-black font-sans">${previewElement.innerHTML}</div>`;
            document.body.appendChild(container);

            const canvas = await html2canvas(container.firstChild as HTMLElement, {
                scale: 2,
                useCORS: true,
                logging: false,
                 onclone: (clonedDoc) => {
                    // This can be used to modify the cloned document before rendering if needed
                }
            });

            document.body.removeChild(container);

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'pt',
                format: 'a4',
            });

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const canvasWidth = canvas.width;
            const canvasHeight = canvas.height;
            const ratio = canvasWidth / canvasHeight;
            const imgHeight = pdfWidth / ratio;
            
            let heightLeft = imgHeight;
            let position = 0;

            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
            heightLeft -= pdfHeight;

            while (heightLeft > 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
                heightLeft -= pdfHeight;
            }

            pdf.save(`ResumeCraft_${resume.personalDetails.name.replace(/\s+/g, '_')}.pdf`);
            toast({ title: 'Success', description: 'Your resume PDF has been downloaded.' });
        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: 'Download Failed', description: 'An error occurred while generating the PDF.' });
        } finally {
            setLoading(prev => ({ ...prev, download: false }));
        }
    };

    const handleDownloadHtml = () => {
        const previewElement = previewRef.current;
        if (!previewElement) {
             toast({ variant: 'destructive', title: 'Error', description: 'Could not find resume preview to download.' });
            return;
        }
        const htmlContent = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Resume - ${resume.personalDetails.name}</title>
                <script src="https://cdn.tailwindcss.com"></script>
                <style>
                    body { font-family: sans-serif; }
                </style>
            </head>
            <body>
                ${previewElement.innerHTML}
            </body>
            </html>
        `;
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ResumeCraft_${resume.personalDetails.name.replace(/\s+/g, '_')}.html`;
        a.click();
        URL.revokeObjectURL(url);
        toast({ title: 'Success', description: 'Your resume HTML has been downloaded.' });
    };

    const handleDownloadDoc = () => {
        const previewElement = previewRef.current;
        if (!previewElement) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not find resume preview to download.' });
            return;
        }
        const htmlContent = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head><meta charset='utf-8'><title>Resume - ${resume.personalDetails.name}</title></head>
            <body>${previewElement.innerHTML}</body>
            </html>
        `;

        const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ResumeCraft_${resume.personalDetails.name.replace(/\s+/g, '_')}.doc`;
        a.click();
        URL.revokeObjectURL(url);
        toast({ title: 'Success', description: 'Your resume DOC has been downloaded.' });
    };

    const handleShare = (platform: 'facebook' | 'linkedin' | 'whatsapp') => {
        // In a real app, you'd want a public URL for the resume
        const url = typeof window !== 'undefined' ? window.location.href : '';
        const text = `Check out my resume for ${resume.personalDetails.jobTitle}: ${resume.personalDetails.name}`;
        let shareUrl = '';
    
        switch (platform) {
            case 'facebook':
                shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
                break;
            case 'linkedin':
                shareUrl = `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(url)}&title=${encodeURIComponent(`My Resume: ${resume.personalDetails.name}`)}&summary=${encodeURIComponent(text)}`;
                break;
            case 'whatsapp':
                shareUrl = `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
                break;
        }
    
        if (shareUrl) {
            window.open(shareUrl, '_blank', 'noopener,noreferrer');
        }
    };
    
    const handlePersonalDetailsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setResume(prev => ({ ...prev, personalDetails: { ...prev.personalDetails, [name]: value } }));
    };

    const handleExperienceChange = (index: number, e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const newExperience = [...resume.experience];
        newExperience[index] = { ...newExperience[index], [name]: value };
        setResume(prev => ({ ...prev, experience: newExperience }));
    };

    const addExperience = () => {
        setResume(prev => ({ ...prev, experience: [...prev.experience, { id: `exp${Date.now()}`, title: '', company: '', dates: '', location: '', description: '' }] }));
    };

    const removeExperience = (index: number) => {
        const newExperience = resume.experience.filter((_, i) => i !== index);
        setResume(prev => ({ ...prev, experience: newExperience }));
    };

    const handleEducationChange = (index: number, e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const newEducation = [...resume.education];
        newEducation[index] = { ...newEducation[index], [name]: value };
        setResume(prev => ({ ...prev, education: newEducation }));
    };

    const addEducation = () => {
        setResume(prev => ({ ...prev, education: [...prev.education, { id: `edu${Date.now()}`, school: '', degree: '', dates: '', description: '' }] }));
    };

    const removeEducation = (index: number) => {
        const newEducation = resume.education.filter((_, i) => i !== index);
        setResume(prev => ({ ...prev, education: newEducation }));
    };

    const handleAwardOrCertificationChange = (index: number, e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const newItems = [...resume.awardsAndCertifications];
        newItems[index] = { ...newItems[index], [name]: value };
        setResume(prev => ({ ...prev, awardsAndCertifications: newItems }));
    };

    const addAwardOrCertification = () => {
        setResume(prev => ({ ...prev, awardsAndCertifications: [...prev.awardsAndCertifications, { id: `award${Date.now()}`, name: '', issuer: '', date: '', description: '' }] }));
    };

    const removeAwardOrCertification = (index: number) => {
        const newItems = resume.awardsAndCertifications.filter((_, i) => i !== index);
        setResume(prev => ({ ...prev, awardsAndCertifications: newItems }));
    };

    const handleSkillsChange = (newSkills: string[]) => {
        setResume(prev => ({ ...prev, skills: newSkills }));
    };
    
    const addSkill = (skill: string) => {
        if (skill && !resume.skills.includes(skill)) {
          setResume(prev => ({ ...prev, skills: [...prev.skills, skill] }));
        }
    };

    const removeSkill = (skillToRemove: string) => {
        handleSkillsChange(resume.skills.filter(skill => skill !== skillToRemove));
    };

    const handleTemplateChange = (template: 'modern' | 'classic' | 'creative' | 'minimalist' | 'technical' | 'academic' | 'visual' | 'functional') => {
        setResume(prev => ({ ...prev, template }));
    };

    const handleLinkedInImport = async () => {
        if (!linkedInUrl) {
            toast({ variant: 'destructive', title: 'Error', description: 'Please enter a LinkedIn profile URL.' });
            return;
        }
        setLoading(prev => ({ ...prev, linkedIn: true }));
        try {
            const profileData = await importLinkedInProfile({ linkedinProfileUrl: linkedInUrl });

            setResume(prev => {
                const newResume = { ...prev };
                if (profileData.personalDetails) {
                    newResume.personalDetails = {
                        ...prev.personalDetails,
                        name: profileData.personalDetails.name || prev.personalDetails.name,
                        email: profileData.personalDetails.email || prev.personalDetails.email,
                        phone: profileData.personalDetails.phone || prev.personalDetails.phone,
                        location: profileData.personalDetails.location || prev.personalDetails.location,
                        linkedin: profileData.personalDetails.linkedinProfileUrl || prev.personalDetails.linkedin,
                    };
                }
                if (profileData.experience && profileData.experience.length > 0) {
                    newResume.experience = profileData.experience.map((exp, i) => ({
                        id: `exp_import_${i}`,
                        title: exp.title || '',
                        company: exp.company || '',
                        dates: exp.dates || '',
                        location: exp.location || '',
                        description: exp.description || ''
                    }));
                }
                if (profileData.education && profileData.education.length > 0) {
                    newResume.education = profileData.education.map((edu, i) => ({
                        id: `edu_import_${i}`,
                        school: edu.school || '',
                        degree: edu.degree || '',
                        dates: edu.dates || '',
                        description: edu.description || ''
                    }));
                }
                if (profileData.skills && profileData.skills.length > 0) {
                    newResume.skills = [...new Set([...prev.skills, ...profileData.skills])];
                }

                return newResume;
            });

            toast({ title: 'Success', description: 'Profile data imported successfully!' });
        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: 'Import Failed', description: 'Could not import data from the provided URL.' });
        } finally {
            setLoading(prev => ({ ...prev, linkedIn: false }));
        }
    };

    const handleSuggestSkills = useCallback(async () => {
        const jobTitle = resume.personalDetails.jobTitle;
        if (!jobTitle) {
            toast({ variant: 'destructive', title: 'No Job Title', description: 'Please enter a job title in your personal details to get skill suggestions.' });
            return;
        }
        setLoading(prev => ({ ...prev, skills: true }));
        try {
            const result = await suggestSkills({ jobTitle });
            setSuggestedSkills(result.skills);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Suggestion Failed', description: 'Could not suggest skills for this job title.' });
        } finally {
            setLoading(prev => ({ ...prev, skills: false }));
        }
    }, [resume.personalDetails.jobTitle, toast]);

    const handleAccordionChange = (value: string) => {
        if (value === 'skills' && !hasFetchedSkills.current) {
            handleSuggestSkills();
            hasFetchedSkills.current = true;
        }
    };

    const handleLogout = async () => {
        try {
            await signOut(auth);
            router.push('/login');
        } catch (error) {
            console.error("Failed to log out", error);
            toast({ variant: 'destructive', title: 'Logout Failed', description: 'An error occurred while logging out.' });
        }
    };

    if (loading.auth) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }

    const Editor = () => (
        <Tabs defaultValue="editor" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="editor">Editor</TabsTrigger>
                <TabsTrigger value="template">Template</TabsTrigger>
            </TabsList>
            <TabsContent value="editor">
                <Accordion type="single" collapsible onValueChange={handleAccordionChange} defaultValue="personal" className="w-full">
                    <AccordionItem value="personal">
                        <AccordionTrigger><div className="flex items-center gap-2"><User /> Personal Details</div></AccordionTrigger>
                        <AccordionContent className="space-y-4 p-1">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input name="name" placeholder="Name" value={resume.personalDetails.name} onChange={handlePersonalDetailsChange} />
                                <Input name="jobTitle" placeholder="Job Title" value={resume.personalDetails.jobTitle} onChange={handlePersonalDetailsChange} />
                                <Input name="email" type="email" placeholder="Email" value={resume.personalDetails.email} onChange={handlePersonalDetailsChange} />
                                <Input name="phone" placeholder="Phone" value={resume.personalDetails.phone} onChange={handlePersonalDetailsChange} />
                                <Input name="location" placeholder="Location" value={resume.personalDetails.location} onChange={handlePersonalDetailsChange} />
                                <Input name="linkedin" placeholder="LinkedIn Profile URL" value={resume.personalDetails.linkedin} onChange={handlePersonalDetailsChange} />
                            </div>
                            <Textarea name="summary" placeholder="Summary" value={resume.personalDetails.summary} onChange={handlePersonalDetailsChange} rows={5} />
                        </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="experience">
                        <AccordionTrigger><div className="flex items-center gap-2"><Briefcase /> Experience</div></AccordionTrigger>
                        <AccordionContent className="space-y-4 p-1">
                            {resume.experience.map((exp, index) => (
                                <Card key={exp.id}>
                                    <CardContent className="p-4 space-y-2 relative">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <Input name="title" placeholder="Job Title" value={exp.title} onChange={(e) => handleExperienceChange(index, e)} />
                                            <Input name="company" placeholder="Company" value={exp.company} onChange={(e) => handleExperienceChange(index, e)} />
                                            <Input name="dates" placeholder="Dates (e.g., 2020 - Present)" value={exp.dates} onChange={(e) => handleExperienceChange(index, e)} />
                                            <Input name="location" placeholder="Location" value={exp.location} onChange={(e) => handleExperienceChange(index, e)} />
                                        </div>
                                        <Textarea name="description" placeholder="Description (use new lines for bullet points)" value={exp.description} onChange={(e) => handleExperienceChange(index, e)} rows={4} />
                                        <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-muted-foreground hover:text-destructive" onClick={() => removeExperience(index)}><Trash2 size={16} /></Button>
                                    </CardContent>
                                </Card>
                            ))}
                            <Button variant="outline" onClick={addExperience}><PlusCircle className="mr-2" size={16} /> Add Experience</Button>
                        </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="education">
                        <AccordionTrigger><div className="flex items-center gap-2"><GraduationCap /> Education</div></AccordionTrigger>
                        <AccordionContent className="space-y-4 p-1">
                            {resume.education.map((edu, index) => (
                                <Card key={edu.id}>
                                    <CardContent className="p-4 space-y-2 relative">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <Input name="school" placeholder="School/University" value={edu.school} onChange={(e) => handleEducationChange(index, e)} />
                                            <Input name="degree" placeholder="Degree" value={edu.degree} onChange={(e) => handleEducationChange(index, e)} />
                                            <Input name="dates" placeholder="Dates (e.g., 2016 - 2018)" value={edu.dates} onChange={(e) => handleEducationChange(index, e)} />
                                        </div>
                                        <Textarea name="description" placeholder="Description" value={edu.description} onChange={(e) => handleEducationChange(index, e)} rows={2} />
                                        <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-muted-foreground hover:text-destructive" onClick={() => removeEducation(index)}><Trash2 size={16} /></Button>
                                    </CardContent>
                                </Card>
                            ))}
                            <Button variant="outline" onClick={addEducation}><PlusCircle className="mr-2" size={16} /> Add Education</Button>
                        </AccordionContent>
                    </AccordionItem>
                    
                    <AccordionItem value="awards">
                        <AccordionTrigger><div className="flex items-center gap-2"><Trophy /> Awards & Certifications</div></AccordionTrigger>
                        <AccordionContent className="space-y-4 p-1">
                            {resume.awardsAndCertifications.map((item, index) => (
                                <Card key={item.id}>
                                    <CardContent className="p-4 space-y-2 relative">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <Input name="name" placeholder="Award or Certification Name" value={item.name} onChange={(e) => handleAwardOrCertificationChange(index, e)} />
                                            <Input name="issuer" placeholder="Issuing Organization" value={item.issuer} onChange={(e) => handleAwardOrCertificationChange(index, e)} />
                                            <Input name="date" placeholder="Date (e.g., 2023)" value={item.date} onChange={(e) => handleAwardOrCertificationChange(index, e)} />
                                        </div>
                                        <Textarea name="description" placeholder="Description" value={item.description} onChange={(e) => handleAwardOrCertificationChange(index, e)} rows={2} />
                                        <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-muted-foreground hover:text-destructive" onClick={() => removeAwardOrCertification(index)}><Trash2 size={16} /></Button>
                                    </CardContent>
                                </Card>
                            ))}
                            <Button variant="outline" onClick={addAwardOrCertification}><PlusCircle className="mr-2" size={16} /> Add Item</Button>
                        </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="skills">
                        <AccordionTrigger><div className="flex items-center gap-2"><Sparkles /> Skills</div></AccordionTrigger>
                        <AccordionContent className="space-y-4 p-1">
                            <div className="flex flex-wrap gap-2">
                                {resume.skills.map(skill => (
                                    <Badge key={skill} variant="secondary" className="text-sm">
                                        {skill}
                                        <button onClick={() => removeSkill(skill)} className="ml-2 rounded-full hover:bg-destructive/20 p-0.5"><Trash2 size={12} /></button>
                                    </Badge>
                                ))}
                            </div>
                            <div className="flex items-center gap-2">
                                <Input
                                    placeholder="Add a new skill"
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            addSkill(e.currentTarget.value);
                                            e.currentTarget.value = '';
                                        }
                                    }}
                                />
                            </div>
                            <Card>
                                <CardHeader className="p-4">
                                    <CardTitle className="text-base flex items-center gap-2"><Wand2 size={18} /> AI Skill Suggester</CardTitle>
                                </CardHeader>
                                <CardContent className="p-4 pt-0 space-y-2">
                                    {loading.skills ? (
                                        <div className="flex items-center justify-center p-4"><Loader2 className="animate-spin" /></div>
                                    ) : (
                                        suggestedSkills.length > 0 ? (
                                            <div className="flex flex-wrap gap-2 pt-2">
                                                {suggestedSkills.map(skill => (
                                                    <Badge key={skill} className="cursor-pointer" onClick={() => { addSkill(skill); setSuggestedSkills(suggestedSkills.filter(i => i !== skill)) }}>
                                                        {skill} <PlusCircle size={12} className="ml-2" />
                                                    </Badge>
                                                ))}
                                            </div>
                                        ) : (
                                            !resume.personalDetails.jobTitle ? 
                                            <p className="text-sm text-muted-foreground">Enter a job title in your personal details to get AI suggestions.</p> :
                                            <p className="text-sm text-muted-foreground">No suggestions found. Try a different job title.</p>
                                        )
                                    )}
                                     <Button variant="ghost" onClick={handleSuggestSkills} disabled={loading.skills || !resume.personalDetails.jobTitle}>
                                        {loading.skills ? <Loader2 className="animate-spin" /> : "Refresh Suggestions"}
                                    </Button>
                                </CardContent>
                            </Card>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </TabsContent>
            <TabsContent value="template">
                 <div className="grid grid-cols-2 gap-4">
                    <Card
                        className={`cursor-pointer ${resume.template === 'modern' ? 'ring-2 ring-primary' : ''}`}
                        onClick={() => handleTemplateChange('modern')}
                    >
                        <CardContent className="p-2">
                            <Image src="https://placehold.co/400x565.png" alt="Modern Template" width={400} height={565} className="rounded-md" data-ai-hint="resume modern" />
                        </CardContent>
                        <p className="text-center font-medium pb-2">Modern</p>
                    </Card>
                    <Card
                        className={`cursor-pointer ${resume.template === 'classic' ? 'ring-2 ring-primary' : ''}`}
                        onClick={() => handleTemplateChange('classic')}
                    >
                        <CardContent className="p-2">
                            <Image src="https://placehold.co/400x565.png" alt="Classic Template" width={400} height={565} className="rounded-md" data-ai-hint="resume classic" />
                        </CardContent>
                        <p className="text-center font-medium pb-2">Classic</p>
                    </Card>
                     <Card
                        className={`cursor-pointer ${resume.template === 'creative' ? 'ring-2 ring-primary' : ''}`}
                        onClick={() => handleTemplateChange('creative')}
                    >
                        <CardContent className="p-2">
                            <Image src="https://placehold.co/400x565.png" alt="Creative Template" width={400} height={565} className="rounded-md" data-ai-hint="resume creative" />
                        </CardContent>
                        <p className="text-center font-medium pb-2">Creative</p>
                    </Card>
                    <Card
                        className={`cursor-pointer ${resume.template === 'minimalist' ? 'ring-2 ring-primary' : ''}`}
                        onClick={() => handleTemplateChange('minimalist')}
                    >
                        <CardContent className="p-2">
                            <Image src="https://placehold.co/400x565.png" alt="Minimalist Template" width={400} height={565} className="rounded-md" data-ai-hint="resume minimalist" />
                        </CardContent>
                        <p className="text-center font-medium pb-2">Minimalist</p>
                    </Card>
                    <Card
                        className={`cursor-pointer ${resume.template === 'technical' ? 'ring-2 ring-primary' : ''}`}
                        onClick={() => handleTemplateChange('technical')}
                    >
                        <CardContent className="p-2">
                            <Image src="https://placehold.co/400x565.png" alt="Technical Template" width={400} height={565} className="rounded-md" data-ai-hint="resume technical" />
                        </CardContent>
                        <p className="text-center font-medium pb-2">Technical</p>
                    </Card>
                    <Card
                        className={`cursor-pointer ${resume.template === 'academic' ? 'ring-2 ring-primary' : ''}`}
                        onClick={() => handleTemplateChange('academic')}
                    >
                        <CardContent className="p-2">
                            <Image src="https://placehold.co/400x565.png" alt="Academic Template" width={400} height={565} className="rounded-md" data-ai-hint="resume academic" />
                        </CardContent>
                        <p className="text-center font-medium pb-2">Academic</p>
                    </Card>
                     <Card
                        className={`cursor-pointer ${resume.template === 'visual' ? 'ring-2 ring-primary' : ''}`}
                        onClick={() => handleTemplateChange('visual')}
                    >
                        <CardContent className="p-2">
                            <Image src="https://placehold.co/400x565.png" alt="Visual Template" width={400} height={565} className="rounded-md" data-ai-hint="resume visual" />
                        </CardContent>
                        <p className="text-center font-medium pb-2">Visual</p>
                    </Card>
                     <Card
                        className={`cursor-pointer ${resume.template === 'functional' ? 'ring-2 ring-primary' : ''}`}
                        onClick={() => handleTemplateChange('functional')}
                    >
                        <CardContent className="p-2">
                            <Image src="https://placehold.co/400x565.png" alt="Functional Template" width={400} height={565} className="rounded-md" data-ai-hint="resume functional" />
                        </CardContent>
                        <p className="text-center font-medium pb-2">Functional</p>
                    </Card>
                </div>
            </TabsContent>
        </Tabs>
    );

    const Preview = () => (
        <Card className="w-full aspect-[8.5/11] overflow-y-auto shadow-lg relative">
             {loading.download && (
                <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
                    <div className="text-center">
                        <Loader2 className="h-12 w-12 animate-spin text-primary" />
                        <p className="mt-4 text-lg font-medium text-primary">Generating PDF...</p>
                    </div>
                </div>
            )}
            <div ref={previewRef} className="p-8 bg-white text-black font-sans">
                {/* Modern Template */}
                {resume.template === 'modern' && (
                    <div>
                        <header className="flex items-center mb-8">
                            {resume.personalDetails.profilePicture &&
                                <Image src={resume.personalDetails.profilePicture} alt={resume.personalDetails.name} width={100} height={100} className="rounded-full mr-8" data-ai-hint="person portrait" />
                            }
                            <div>
                                <h1 className="text-4xl font-bold text-slate-800">{resume.personalDetails.name}</h1>
                                <p className="text-xl text-primary">{resume.personalDetails.jobTitle}</p>
                                <div className="flex text-xs gap-4 mt-2 text-slate-600">
                                    <span>{resume.personalDetails.email}</span>
                                    <span>{resume.personalDetails.phone}</span>
                                    <span>{resume.personalDetails.location}</span>
                                    <a href={`https://${resume.personalDetails.linkedin}`} target="_blank" rel="noreferrer" className="text-primary hover:underline">{resume.personalDetails.linkedin}</a>
                                </div>
                            </div>
                        </header>
                        <section className="mb-6">
                            <h2 className="text-2xl font-semibold border-b-2 border-primary pb-2 mb-4 text-slate-700">Summary</h2>
                            <p className="text-sm text-slate-600">{resume.personalDetails.summary}</p>
                        </section>
                        <section className="mb-6">
                            <h2 className="text-2xl font-semibold border-b-2 border-primary pb-2 mb-4 text-slate-700">Experience</h2>
                            {resume.experience.map(exp => (
                                <div key={exp.id} className="mb-4">
                                    <h3 className="text-lg font-bold text-slate-800">{exp.title}</h3>
                                    <p className="font-semibold text-slate-600">{exp.company} | {exp.location} | {exp.dates}</p>
                                    <ul className="list-disc pl-5 mt-1 text-sm text-slate-600">
                                        {exp.description.split('\\n').map((line, i) => line && <li key={i}>{line.replace(/^- /, '')}</li>)}
                                    </ul>
                                </div>
                            ))}
                        </section>
                        <section className="mb-6">
                            <h2 className="text-2xl font-semibold border-b-2 border-primary pb-2 mb-4 text-slate-700">Education</h2>
                            {resume.education.map(edu => (
                                <div key={edu.id} className="mb-4">
                                    <h3 className="text-lg font-bold text-slate-800">{edu.school}</h3>
                                    <p className="font-semibold text-slate-600">{edu.degree} | {edu.dates}</p>
                                    <ul className="list-disc pl-5 mt-1 text-sm text-slate-600">
                                        {edu.description.split('\\n').map((line, i) => line && <li key={i}>{line.replace(/^- /, '')}</li>)}
                                    </ul>
                                </div>
                            ))}
                        </section>
                        <section className="mb-6">
                            <h2 className="text-2xl font-semibold border-b-2 border-primary pb-2 mb-4 text-slate-700">Awards & Certifications</h2>
                            {resume.awardsAndCertifications.map(award => (
                                <div key={award.id} className="mb-4">
                                    <h3 className="text-lg font-bold text-slate-800">{award.name}</h3>
                                    <p className="font-semibold text-slate-600">{award.issuer} | {award.date}</p>
                                    <p className="text-sm text-slate-600">{award.description}</p>
                                </div>
                            ))}
                        </section>
                        <section>
                            <h2 className="text-2xl font-semibold border-b-2 border-primary pb-2 mb-4 text-slate-700">Skills</h2>
                            <div className="flex flex-wrap gap-2">
                                {resume.skills.map(skill => <Badge key={skill} variant="default" className="bg-primary/80 text-white">{skill}</Badge>)}
                            </div>
                        </section>
                    </div>
                )}
                {/* Classic Template */}
                {resume.template === 'classic' && (
                    <div className="font-serif">
                        <header className="text-center mb-8">
                            <h1 className="text-5xl font-bold tracking-wider">{resume.personalDetails.name}</h1>
                            <p className="text-xl mt-2">{resume.personalDetails.jobTitle}</p>
                            <p className="text-sm mt-2">{resume.personalDetails.location} | {resume.personalDetails.phone} | {resume.personalDetails.email} | <a href={`https://${resume.personalDetails.linkedin}`} className="text-blue-700">{resume.personalDetails.linkedin}</a></p>
                        </header>
                        <p className="text-center text-sm mb-8">{resume.personalDetails.summary}</p>
                        <hr className="my-6" />
                        <h2 className="text-2xl font-bold tracking-widest text-center mb-4">EXPERIENCE</h2>
                        {resume.experience.map(exp => (
                            <div key={exp.id} className="mb-4">
                                <div className="flex justify-between">
                                    <h3 className="text-lg font-bold">{exp.company}</h3>
                                    <p className="font-bold">{exp.dates}</p>
                                </div>
                                <div className="flex justify-between italic">
                                    <p>{exp.title}</p>
                                    <p>{exp.location}</p>
                                </div>
                                <ul className="list-disc pl-5 mt-1 text-sm">
                                    {exp.description.split('\\n').map((line, i) => line && <li key={i}>{line.replace(/^- /, '')}</li>)}
                                </ul>
                            </div>
                        ))}
                        <hr className="my-6" />
                        <h2 className="text-2xl font-bold tracking-widest text-center mb-4">EDUCATION</h2>
                        {resume.education.map(edu => (
                            <div key={edu.id} className="mb-4">
                                <div className="flex justify-between">
                                    <h3 className="text-lg font-bold">{edu.school}</h3>
                                    <p className="font-bold">{edu.dates}</p>
                                </div>
                                <p className="italic">{edu.degree}</p>
                                <ul className="list-disc pl-5 mt-1 text-sm">
                                    {edu.description.split('\\n').map((line, i) => line && <li key={i}>{line.replace(/^- /, '')}</li>)}
                                </ul>
                            </div>
                        ))}
                        <hr className="my-6" />
                        <h2 className="text-2xl font-bold tracking-widest text-center mb-4">AWARDS & CERTIFICATIONS</h2>
                        {resume.awardsAndCertifications.map(award => (
                            <div key={award.id} className="mb-4 text-center">
                                <h3 className="text-lg font-bold">{award.name}</h3>
                                <p>{award.issuer} ({award.date})</p>
                                <p className="text-sm italic">{award.description}</p>
                            </div>
                        ))}
                        <hr className="my-6" />
                        <h2 className="text-2xl font-bold tracking-widest text-center mb-4">SKILLS</h2>
                        <p className="text-center text-sm">{resume.skills.join(' · ')}</p>
                    </div>
                )}
                {/* Creative Template */}
                {resume.template === 'creative' && (
                    <div className="font-sans grid grid-cols-3 gap-8">
                        <div className="col-span-1 bg-slate-100 p-6 rounded-l-lg">
                           <div className="flex flex-col items-center text-center">
                                {resume.personalDetails.profilePicture &&
                                    <Image src={resume.personalDetails.profilePicture} alt={resume.personalDetails.name} width={120} height={120} className="rounded-full mb-4 border-4 border-white shadow-lg" data-ai-hint="person portrait" />
                                }
                                <h1 className="text-3xl font-bold text-slate-800">{resume.personalDetails.name}</h1>
                                <p className="text-lg text-primary">{resume.personalDetails.jobTitle}</p>
                           </div>
                           <hr className="my-6" />
                           <div>
                                <h2 className="text-lg font-bold text-slate-700 mb-2 uppercase tracking-wider">Contact</h2>
                                <p className="text-xs text-slate-600 mb-1">{resume.personalDetails.email}</p>
                                <p className="text-xs text-slate-600 mb-1">{resume.personalDetails.phone}</p>
                                <p className="text-xs text-slate-600 mb-1">{resume.personalDetails.location}</p>
                                <a href={`https://${resume.personalDetails.linkedin}`} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">{resume.personalDetails.linkedin}</a>
                           </div>
                           <hr className="my-6" />
                            <div>
                                <h2 className="text-lg font-bold text-slate-700 mb-2 uppercase tracking-wider">Skills</h2>
                                <div className="flex flex-wrap gap-2">
                                    {resume.skills.map(skill => <Badge key={skill} variant="secondary" className="bg-primary/20 text-primary">{skill}</Badge>)}
                                </div>
                            </div>
                        </div>
                        <div className="col-span-2 p-6">
                            <section className="mb-6">
                                <h2 className="text-2xl font-bold text-slate-700 mb-4 flex items-center gap-2"><User className="text-primary"/> Summary</h2>
                                <p className="text-sm text-slate-600">{resume.personalDetails.summary}</p>
                            </section>
                            <section className="mb-6">
                                <h2 className="text-2xl font-bold text-slate-700 mb-4 flex items-center gap-2"><Briefcase className="text-primary"/> Experience</h2>
                                {resume.experience.map(exp => (
                                    <div key={exp.id} className="mb-4">
                                        <h3 className="text-lg font-bold text-slate-800">{exp.title}</h3>
                                        <p className="font-semibold text-slate-600 text-sm">{exp.company} | {exp.location} | {exp.dates}</p>
                                        <ul className="list-disc pl-5 mt-1 text-sm text-slate-600">
                                            {exp.description.split('\\n').map((line, i) => line && <li key={i}>{line.replace(/^- /, '')}</li>)}
                                        </ul>
                                    </div>
                                ))}
                            </section>
                            <section>
                                <h2 className="text-2xl font-bold text-slate-700 mb-4 flex items-center gap-2"><GraduationCap className="text-primary"/> Education</h2>
                                {resume.education.map(edu => (
                                    <div key={edu.id} className="mb-4">
                                        <h3 className="text-lg font-bold text-slate-800">{edu.school}</h3>
                                        <p className="font-semibold text-slate-600 text-sm">{edu.degree} | {edu.dates}</p>
                                        <ul className="list-disc pl-5 mt-1 text-sm text-slate-600">
                                            {edu.description.split('\\n').map((line, i) => line && <li key={i}>{line.replace(/^- /, '')}</li>)}
                                        </ul>
                                    </div>
                                ))}
                            </section>
                            <section className="mt-6">
                                <h2 className="text-2xl font-bold text-slate-700 mb-4 flex items-center gap-2"><Trophy className="text-primary"/> Awards & Certifications</h2>
                                {resume.awardsAndCertifications.map(award => (
                                    <div key={award.id} className="mb-4">
                                        <h3 className="text-lg font-bold text-slate-800">{award.name}</h3>
                                        <p className="font-semibold text-slate-600 text-sm">{award.issuer} | {award.date}</p>
                                        <p className="text-sm text-slate-600">{award.description}</p>
                                    </div>
                                ))}
                            </section>
                        </div>
                    </div>
                )}
                 {/* Minimalist Template */}
                {resume.template === 'minimalist' && (
                    <div className="font-sans text-slate-700">
                        <header className="text-center mb-10">
                            <h1 className="text-6xl font-extralight tracking-tighter">{resume.personalDetails.name}</h1>
                            <p className="text-xl mt-2 text-primary">{resume.personalDetails.jobTitle}</p>
                        </header>
                        <div className="grid grid-cols-12 gap-10">
                           <div className="col-span-4">
                                <h3 className="font-bold tracking-widest uppercase text-sm mb-3">About Me</h3>
                                <p className="text-sm mb-6">{resume.personalDetails.summary}</p>
                                
                                <h3 className="font-bold tracking-widest uppercase text-sm mb-3">Contact</h3>
                                <div className="text-sm space-y-1">
                                    <p>{resume.personalDetails.email}</p>
                                    <p>{resume.personalDetails.phone}</p>
                                    <p>{resume.personalDetails.location}</p>
                                    <a href={`https://${resume.personalDetails.linkedin}`} target="_blank" rel="noreferrer" className="text-primary hover:underline">{resume.personalDetails.linkedin}</a>
                                </div>
                           </div>
                           <div className="col-span-8">
                                <h3 className="font-bold tracking-widest uppercase text-sm mb-4">Experience</h3>
                                {resume.experience.map(exp => (
                                    <div key={exp.id} className="mb-4">
                                        <h4 className="font-semibold text-lg">{exp.title}</h4>
                                        <p className="text-md">{exp.company}</p>
                                        <p className="text-xs text-muted-foreground">{exp.dates} | {exp.location}</p>
                                        <ul className="mt-1 text-sm space-y-1">
                                             {exp.description.split('\\n').map((line, i) => line && <li key={i}>{line.replace(/^- /, '')}</li>)}
                                        </ul>
                                    </div>
                                ))}
                                <hr className="my-6" />
                                 <h3 className="font-bold tracking-widest uppercase text-sm mb-4">Education</h3>
                                {resume.education.map(edu => (
                                    <div key={edu.id} className="mb-4">
                                        <h4 className="font-semibold text-lg">{edu.school}</h4>
                                        <p className="text-md">{edu.degree}</p>
                                        <p className="text-xs text-muted-foreground">{edu.dates}</p>
                                    </div>
                                ))}
                                <hr className="my-6" />
                                <h3 className="font-bold tracking-widest uppercase text-sm mb-4">Awards & Certs</h3>
                                {resume.awardsAndCertifications.map(award => (
                                    <div key={award.id} className="mb-4">
                                        <h4 className="font-semibold text-lg">{award.name}</h4>
                                        <p className="text-md">{award.issuer}</p>
                                        <p className="text-xs text-muted-foreground">{award.date}</p>
                                    </div>
                                ))}
                                <hr className="my-6" />
                                <h3 className="font-bold tracking-widest uppercase text-sm mb-3">Skills</h3>
                                <p className="text-sm">{resume.skills.join(', ')}</p>
                           </div>
                        </div>
                    </div>
                )}
                 {/* Technical Template */}
                {resume.template === 'technical' && (
                    <div className="font-mono text-sm">
                        <header className="mb-8 flex justify-between items-baseline">
                           <div>
                                <h1 className="text-3xl font-bold">{resume.personalDetails.name}</h1>
                                <p className="text-primary">{resume.personalDetails.jobTitle}</p>
                           </div>
                            <div className="text-right text-xs">
                                <p>{resume.personalDetails.email}</p>
                                <p>{resume.personalDetails.phone}</p>
                                <p>{resume.personalDetails.location}</p>
                                <a href={`https://${resume.personalDetails.linkedin}`} target="_blank" rel="noreferrer" className="text-primary hover:underline">{resume.personalDetails.linkedin}</a>
                            </div>
                        </header>
                         <section className="mb-6">
                             <h2 className="text-lg font-bold uppercase text-primary mb-2">// ABOUT</h2>
                            <p>{resume.personalDetails.summary}</p>
                        </section>
                        <section className="mb-6">
                            <h2 className="text-lg font-bold uppercase text-primary mb-2">// SKILLS</h2>
                            <div className="flex flex-wrap gap-2">
                                {resume.skills.map(skill => <span key={skill} className="bg-slate-200 px-2 py-1 rounded">{skill}</span>)}
                            </div>
                        </section>
                        <section className="mb-6">
                            <h2 className="text-lg font-bold uppercase text-primary mb-2">// EXPERIENCE</h2>
                            {resume.experience.map(exp => (
                                <div key={exp.id} className="mb-4">
                                    <h3 className="text-md font-bold text-slate-800">{exp.title} @ {exp.company}</h3>
                                    <p className="text-xs text-slate-500 mb-1">{exp.dates} | {exp.location}</p>
                                    <ul className="pl-5">
                                        {exp.description.split('\\n').map((line, i) => line && <li key={i} className="before:content-['>_'] before:mr-2">{line.replace(/^- /, '')}</li>)}
                                    </ul>
                                </div>
                            ))}
                        </section>
                        <section>
                            <h2 className="text-lg font-bold uppercase text-primary mb-2">// EDUCATION</h2>
                            {resume.education.map(edu => (
                                <div key={edu.id} className="mb-4">
                                    <h3 className="text-md font-bold text-slate-800">{edu.school}</h3>
                                    <p>{edu.degree}</p>
                                    <p className="text-xs text-slate-500">{edu.dates}</p>
                                </div>
                            ))}
                        </section>
                        <section className="mt-6">
                            <h2 className="text-lg font-bold uppercase text-primary mb-2">// AWARDS</h2>
                            {resume.awardsAndCertifications.map(award => (
                                <div key={award.id} className="mb-4">
                                    <h3 className="text-md font-bold text-slate-800">{award.name} - {award.issuer} ({award.date})</h3>
                                    <p className="pl-5 before:content-['>_'] before:mr-2">{award.description}</p>
                                </div>
                            ))}
                        </section>
                    </div>
                )}
                {/* Academic Template */}
                {resume.template === 'academic' && (
                    <div className="font-serif">
                        <header className="text-center mb-8">
                            <h1 className="text-4xl font-bold">{resume.personalDetails.name}</h1>
                             <div className="flex justify-center text-sm gap-4 mt-2 text-slate-600">
                                <span>{resume.personalDetails.email}</span>
                                <span>{resume.personalDetails.phone}</span>
                                <span>{resume.personalDetails.location}</span>
                                <a href={`https://${resume.personalDetails.linkedin}`} target="_blank" rel="noreferrer" className="text-primary hover:underline">{resume.personalDetails.linkedin}</a>
                            </div>
                        </header>

                        <section className="mb-6">
                            <h2 className="text-xl font-bold border-b-2 border-slate-300 pb-1 mb-2">Education</h2>
                            {resume.education.map(edu => (
                                <div key={edu.id} className="mb-3">
                                    <div className="flex justify-between">
                                        <h3 className="font-bold text-slate-800">{edu.school}</h3>
                                        <p className="text-sm">{edu.dates}</p>
                                    </div>
                                    <p className="italic">{edu.degree}</p>
                                     <p className="text-sm text-slate-600 mt-1">{edu.description.replace(/^- /, '')}</p>
                                </div>
                            ))}
                        </section>

                         <section className="mb-6">
                            <h2 className="text-xl font-bold border-b-2 border-slate-300 pb-1 mb-2">Professional Experience</h2>
                            {resume.experience.map(exp => (
                                <div key={exp.id} className="mb-3">
                                    <div className="flex justify-between">
                                        <h3 className="font-bold text-slate-800">{exp.title}</h3>
                                        <p className="text-sm">{exp.dates}</p>
                                    </div>
                                     <div className="flex justify-between">
                                        <p className="italic">{exp.company}</p>
                                        <p className="text-sm italic">{exp.location}</p>
                                     </div>
                                    <ul className="list-disc pl-6 mt-1 text-sm text-slate-600">
                                        {exp.description.split('\\n').map((line, i) => line && <li key={i}>{line.replace(/^- /, '')}</li>)}
                                    </ul>
                                </div>
                            ))}
                        </section>

                        <section className="mb-6">
                            <h2 className="text-xl font-bold border-b-2 border-slate-300 pb-1 mb-2">Awards and Certifications</h2>
                            {resume.awardsAndCertifications.map(award => (
                                <div key={award.id} className="mb-3">
                                    <div className="flex justify-between">
                                        <h3 className="font-bold text-slate-800">{award.name}</h3>
                                        <p className="text-sm">{award.date}</p>
                                    </div>
                                    <p className="italic">{award.issuer}</p>
                                    <p className="text-sm text-slate-600 mt-1">{award.description}</p>
                                </div>
                            ))}
                        </section>

                        <section>
                            <h2 className="text-xl font-bold border-b-2 border-slate-300 pb-1 mb-2">Skills</h2>
                             <div className="columns-3 text-sm">
                                {resume.skills.map(skill => <p key={skill}>{skill}</p>)}
                            </div>
                        </section>
                    </div>
                )}
                {/* Visual Template */}
                {resume.template === 'visual' && (
                    <div className="bg-slate-50">
                        <header className="bg-primary/80 text-primary-foreground p-10 text-center">
                             {resume.personalDetails.profilePicture &&
                                <Image src={resume.personalDetails.profilePicture} alt={resume.personalDetails.name} width={120} height={120} className="rounded-full mb-4 inline-block border-4 border-white shadow-lg" data-ai-hint="person portrait" />
                            }
                            <h1 className="text-5xl font-bold">{resume.personalDetails.name}</h1>
                            <p className="text-xl mt-2">{resume.personalDetails.jobTitle}</p>
                        </header>
                         <div className="p-8">
                            <div className="grid grid-cols-3 gap-8">
                                <div className="col-span-1">
                                    <h2 className="font-bold text-primary uppercase tracking-widest text-lg mb-4 flex items-center gap-2"><User /> Contact</h2>
                                     <div className="text-sm space-y-1 mb-6">
                                        <p>{resume.personalDetails.email}</p>
                                        <p>{resume.personalDetails.phone}</p>
                                        <p>{resume.personalDetails.location}</p>
                                        <a href={`https://${resume.personalDetails.linkedin}`} target="_blank" rel="noreferrer" className="text-primary hover:underline">{resume.personalDetails.linkedin}</a>
                                    </div>
                                    <h2 className="font-bold text-primary uppercase tracking-widest text-lg mb-4 flex items-center gap-2"><Sparkles /> Skills</h2>
                                     <div className="flex flex-wrap gap-2">
                                        {resume.skills.map(skill => <Badge key={skill} variant="secondary">{skill}</Badge>)}
                                    </div>
                                    <h2 className="font-bold text-primary uppercase tracking-widest text-lg mb-4 mt-6 flex items-center gap-2"><Trophy /> Awards</h2>
                                     <div className="space-y-2">
                                        {resume.awardsAndCertifications.map(award => (
                                            <div key={award.id} className="text-sm">
                                                <h3 className="font-bold">{award.name}</h3>
                                                <p className="text-xs italic">{award.issuer} - {award.date}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                 <div className="col-span-2">
                                    <h2 className="font-bold text-primary uppercase tracking-widest text-lg mb-4">Summary</h2>
                                    <p className="text-sm mb-6">{resume.personalDetails.summary}</p>

                                    <h2 className="font-bold text-primary uppercase tracking-widest text-lg mb-4 flex items-center gap-2"><Briefcase/> Experience</h2>
                                    {resume.experience.map(exp => (
                                        <div key={exp.id} className="mb-4">
                                            <h3 className="font-bold">{exp.title}</h3>
                                            <p className="text-sm italic">{exp.company} | {exp.dates}</p>
                                            <ul className="list-disc pl-5 mt-1 text-sm">
                                                {exp.description.split('\\n').map((line, i) => line && <li key={i}>{line.replace(/^- /, '')}</li>)}
                                            </ul>
                                        </div>
                                    ))}

                                    <h2 className="font-bold text-primary uppercase tracking-widest text-lg mb-4 flex items-center gap-2"><GraduationCap /> Education</h2>
                                     {resume.education.map(edu => (
                                        <div key={edu.id} className="mb-4">
                                            <h3 className="font-bold">{edu.school}</h3>
                                            <p className="text-sm italic">{edu.degree} | {edu.dates}</p>
                                        </div>
                                    ))}
                                 </div>
                            </div>
                         </div>
                    </div>
                )}
                 {/* Functional Template */}
                {resume.template === 'functional' && (
                    <div>
                        <header className="text-center mb-8">
                            <h1 className="text-4xl font-bold">{resume.personalDetails.name}</h1>
                            <p className="text-xl mt-1">{resume.personalDetails.jobTitle}</p>
                             <div className="flex justify-center text-xs gap-4 mt-2 text-slate-600">
                                <span>{resume.personalDetails.email}</span>
                                <span>{resume.personalDetails.phone}</span>
                                <span>{resume.personalDetails.location}</span>
                                <a href={`https://${resume.personalDetails.linkedin}`} target="_blank" rel="noreferrer" className="text-primary hover:underline">{resume.personalDetails.linkedin}</a>
                            </div>
                        </header>
                         <section className="mb-6 text-center">
                            <h2 className="text-xl font-bold border-b pb-2 mb-2 uppercase tracking-wider text-slate-700">Summary</h2>
                            <p className="text-sm">{resume.personalDetails.summary}</p>
                        </section>
                        <section className="mb-6">
                            <h2 className="text-xl font-bold border-b pb-2 mb-4 uppercase tracking-wider text-slate-700">Areas of Expertise</h2>
                            <div className="columns-2 text-sm">
                                {resume.skills.map(skill => (
                                    <div key={skill} className="flex items-center gap-2 mb-1">
                                        <Star size={14} className="text-primary" />
                                        <span>{skill}</span>
                                    </div>
                                ))}
                            </div>
                        </section>
                        <section className="mb-6">
                            <h2 className="text-xl font-bold border-b pb-2 mb-4 uppercase tracking-wider text-slate-700">Key Accomplishments / Awards</h2>
                            {resume.awardsAndCertifications.map(award => (
                                <div key={award.id} className="mb-2">
                                    <h3 className="text-lg font-bold flex items-center gap-2"> <Trophy size={16} className="text-primary"/> {award.name}</h3>
                                    <p className="text-sm italic pl-8">{award.issuer} - {award.date}</p>
                                    <p className="text-sm pl-8">{award.description}</p>
                                </div>
                            ))}
                        </section>
                        <section className="mb-6">
                            <h2 className="text-xl font-bold border-b pb-2 mb-4 uppercase tracking-wider text-slate-700">Work History</h2>
                            {resume.experience.map(exp => (
                                <div key={exp.id} className="mb-4">
                                    <h3 className="text-lg font-bold">{exp.title}</h3>
                                    <p className="italic text-sm">{exp.company} | {exp.location} | {exp.dates}</p>
                                    <ul className="list-disc pl-5 mt-1 text-sm text-slate-600">
                                        {exp.description.split('\\n').map((line, i) => line && <li key={i}>{line.replace(/^- /, '')}</li>)}
                                    </ul>
                                </div>
                            ))}
                        </section>
                         <section>
                            <h2 className="text-xl font-bold border-b pb-2 mb-4 uppercase tracking-wider text-slate-700">Education</h2>
                            {resume.education.map(edu => (
                                <div key={edu.id}>
                                    <h3 className="text-lg font-bold">{edu.school} - <span className="italic font-normal">{edu.degree}</span> ({edu.dates})</h3>
                                </div>
                            ))}
                        </section>
                    </div>
                )}
            </div>
        </Card>
    );

    return (
        <div className="min-h-screen bg-secondary">
            <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2" prefetch={false}>
                        <FileText className="h-6 w-6 text-primary" />
                        <span className="text-lg font-semibold font-headline">ResumeCraft</span>
                    </Link>
                    <div className="flex items-center gap-2">
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="outline"><Linkedin className="mr-2" size={16} /> Import from LinkedIn</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Import from LinkedIn</DialogTitle>
                                    <DialogDescription>
                                        Paste your LinkedIn profile URL to automatically fill in your details.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-2">
                                    <Label htmlFor="linkedin-url">LinkedIn URL</Label>
                                    <Input id="linkedin-url" placeholder="https://www.linkedin.com/in/your-profile" value={linkedInUrl} onChange={(e) => setLinkedInUrl(e.target.value)} />
                                </div>
                                <DialogFooter>
                                    <Button onClick={handleLinkedInImport} disabled={loading.linkedIn}>
                                        {loading.linkedIn ? <Loader2 className="animate-spin" /> : "Import"}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                 <Button>
                                    <Share2 className="mr-2" size={16} /> Share
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleShare('facebook')}>
                                    <Facebook className="mr-2 h-4 w-4" />
                                    <span>Facebook</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleShare('whatsapp')}>
                                    <WhatsAppIcon className="mr-2 h-4 w-4" />
                                    <span>WhatsApp</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleShare('linkedin')}>
                                    <Linkedin className="mr-2 h-4 w-4" />
                                    <span>LinkedIn</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button disabled={loading.download}>
                                    {loading.download ? <Loader2 className="animate-spin mr-2" /> : <Download className="mr-2" size={16} />}
                                    Download
                                    <ChevronDown className="ml-2 h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={handleDownloadPdf}>
                                    <FileImage className="mr-2 h-4 w-4" />
                                    <span>PDF</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={handleDownloadHtml}>
                                    <FileCode className="mr-2 h-4 w-4" />
                                    <span>HTML</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={handleDownloadDoc}>
                                    <FileText className="mr-2 h-4 w-4" />
                                    <span>DOC</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <Button variant="outline" onClick={handleLogout}>
                            <LogOut className="mr-2" size={16} /> Logout
                        </Button>
                    </div>
                </div>
            </header>

            <main className="container mx-auto p-4 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div className="lg:hidden">
                    <div className="flex items-center justify-center rounded-md bg-muted p-1 text-muted-foreground w-full mb-4">
                        <button 
                            onClick={() => setView('editor')}
                            className={`w-full inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${view === 'editor' ? 'bg-background text-foreground shadow-sm' : ''}`}
                        >
                            <Code className="mr-2" size={16} />Editor
                        </button>
                        <button 
                            onClick={() => setView('preview')}
                            className={`w-full inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${view === 'preview' ? 'bg-background text-foreground shadow-sm' : ''}`}
                        >
                             <Eye className="mr-2" size={16} />Preview
                        </button>
                    </div>
                    {view === 'editor' ? <Editor /> : <Preview />}
                </div>

                <div className="hidden lg:block">
                    <Editor />
                </div>
                <div className="hidden lg:block sticky top-20">
                    <Preview />
                </div>
            </main>
        </div>
    );
}
