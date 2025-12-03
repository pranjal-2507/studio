import { Zap, Briefcase, Megaphone, Package } from 'lucide-react';

export const TEAMS = [
    {
        id: 'product',
        name: 'Product & Tech',
        icon: Zap,
        description: 'Release notes, feature specs, and technical documentation.',
        contentTypes: [
            { id: 'release_note', label: 'Release Note', prompt: 'Write a release note for a new feature. Focus on technical accuracy and user benefit.' },
            { id: 'feature_spec', label: 'Feature Specification', prompt: 'Draft a feature specification outline. Focus on AI-driven workflows and efficiency.' },
            { id: 'tech_blog', label: 'Tech Blog Post', prompt: 'Write a technical blog post about our sustainability tech stack.' }
        ]
    },
    {
        id: 'sales',
        name: 'Sales',
        icon: Briefcase,
        description: 'Outreach emails, pitch decks, and case study outlines.',
        contentTypes: [
            { id: 'cold_email', label: 'Cold Outreach Email', prompt: 'Write a persuasive cold email to a prospect. Focus on accelerating measurement and reporting.' },
            { id: 'value_prop', label: 'Value Proposition One-Pager', prompt: 'Draft a one-page value proposition focusing on ROI and net-zero goals.' },
            { id: 'follow_up', label: 'Meeting Follow-up', prompt: 'Write a friendly professional follow-up email after a demo.' }
        ]
    },
    {
        id: 'marketing',
        name: 'Marketing',
        icon: Megaphone,
        description: 'Social media posts, PR releases, and blog articles.',
        contentTypes: [
            { id: 'linkedin_post', label: 'LinkedIn Post', prompt: 'Write an engaging LinkedIn post. Use emojis, professional yet friendly tone. Hashtags: #Newtral #NetZero #Sustainability.' },
            { id: 'blog_post', label: 'General Blog Post', prompt: 'Write a blog post about sustainability trends. Educate the audience.' },
            { id: 'pr_release', label: 'Press Release', prompt: 'Draft a press release announcing a new partnership or milestone.' }
        ]
    },
    {
        id: 'delivery',
        name: 'Delivery',
        icon: Package,
        description: 'Client reports, meeting minutes, and implementation plans.',
        contentTypes: [
            { id: 'client_update', label: 'Client Status Update', prompt: 'Write a weekly status update email for a client. Professional and reassuring.' },
            { id: 'workshop_agenda', label: 'Workshop Agenda', prompt: 'Create an agenda for a sustainability strategy workshop.' },
            { id: 'implementation_plan', label: 'Implementation Roadmap', prompt: 'Outline a high-level implementation roadmap for Newtral software.' }
        ]
    }
];

export const TEMPLATES = {
    blank: {
        name: 'Blank Page',
        data: {
            title: 'New Page',
            subtitle: 'Subtitle',
            section1Title: 'Section 1',
            section1Content: '',
            section2Title: 'Section 2',
            section2Content: ''
        }
    },
    overview: {
        name: 'Company Overview',
        data: {
            title: 'Newtral',
            subtitle: 'Industry-Specific Sustainability, Delivered',
            section1Title: 'OUR MISSION',
            section1Content: 'To drive businesses toward net zero by accelerating measurement, reporting, and reduction through AI-driven workflows. We believe in transparency, innovation, and providing experts who understand your specific industry challenges.',
            section2Title: 'CORE CAPABILITIES',
            section2Content: '• Automated Carbon Accounting\n• Scope 3 Value Chain Analysis\n• Real-time Reduction Recommendations\n• Audit-Ready Reporting Frameworks'
        }
    },
    briefing: {
        name: 'News Briefing',
        data: {
            title: 'Market Briefing',
            subtitle: 'Regulatory Updates',
            section1Title: 'LATEST NEWS',
            section1Content: 'The European Commission has recently updated the CSRD guidelines, impacting how our enterprise clients report on Scope 3 emissions.',
            section2Title: 'OUR RESPONSE',
            section2Content: 'Newtral is updating the compliance engine. We expect a 15% increase in data granularity requirements.'
        }
    },
    metrics: {
        name: 'Metrics Report',
        data: {
            title: 'Q3 Impact Report',
            subtitle: 'Performance Metrics',
            section1Title: 'KEY HIGHLIGHTS',
            section1Content: '• Total emissions tracked: 1.2M tCO2e\n• Reduction initiatives active: 14\n• Data completeness score: 94%',
            section2Title: 'ANALYSIS',
            section2Content: 'The platform has successfully identified 3 major reduction opportunities in the logistics supply chain, projected to save 400 tCO2e annually.'
        }
    }
};
