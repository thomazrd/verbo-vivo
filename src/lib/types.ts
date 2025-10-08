
import type { Timestamp, FieldValue } from "firebase/firestore";
import { z } from "zod";
import type { LucideIcon } from 'lucide-react';

export interface Opportunity {
  id: string;
  type: string;
  title: string;
  description: string;
  icon: LucideIcon;
  details: { label: string; value: string }[];
  link?: string;
  imageUrl?: string;
  value: number; // For sorting and filtering
  createdAt: Date;
  advertiserName?: string;
  advertiserAvatar?: string;
  advertiserReputation?: 'Bronze' | 'Prata' | 'Ouro' | 'Diamante';
  advertiserRating?: number;
}

export interface BibleVerse {
  reference: string;
  text: string;
  bibleVersion?: string;
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  createdAt: Timestamp | FieldValue;
  citedVerses?: BibleVerse[];
  hasPlanButton?: boolean;
  topic?: string;
  history?: { role: string, parts: { text: string }[] }[]; // Adicionado para o histórico
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: Timestamp;
  location: string;
  price: number;
  slots: number;
  creatorId: string;
  creatorName: string;
  creatorPhotoURL: string | null;
  attendees?: string[];
  createdAt: Timestamp;
}

export interface Pitch {
  id: string;
  title: string;
  description: string;
  sector: string;
  investmentSought: number;
  equityOffered: number;
  videoUrl?: string | null;
  documentUrls?: string[];
  creatorId: string;
  creatorName: string;
  creatorPhotoURL: string | null;
  createdAt: Timestamp;
  status: 'ACTIVE' | 'FUNDED' | 'CLOSED';
}


export interface Task {
  day: number;
  verseReference: string;
  description: string;
  completed?: boolean;
}

export interface Plan {
  id:string;
  title: string;
  tasks: Task[];
  createdAt: Timestamp;
}

export interface JournalEntry {
  id: string;
  userId: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  title?: string;
  content: string;
  category: 'Pedido' | 'Agradecimento' | 'Reflexão';
  tags?: string[];
  reminderSchedule?: {
      isEnabled: boolean;
      days: string[]; // e.g., ['seg', 'qua', 'sex']
      time: string; // e.g., "08:00"
  } | null;
}

export interface Verse {
  reference: string;
  text: string;
  theme: string;
}

export interface SavedQuote {
    id: string;
    userId: string;
    quote: string;
    author: string;
    createdAt: Timestamp;
}

export interface WisdomPearl {
  id: string;
  text: string;
  reference: string;
  bookAbbrev: string;
  chapter: number;
}

export interface Meditation {
  id: string;
  userId: string;
  verseReference: string;
  verseText: string;
  createdAt: Timestamp;
  responses: { question: string; answer: string; }[];
}

export interface BibleCharacter {
  id: string;
  name: string;
  summary: string;
  keyVerses: string[];
  studyPlan: Task[];
  imageSrc: string;
  imageHint: string;
}

// --- Tipos da Comunidade da Congregação ---
export interface BibleVersion {
  id: string;
  name: string;
  language: string;
  apiSource: 'abibliadigital' | 'apibible';
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  createdAt: Timestamp;
  onboardingCompleted: boolean;
  armorOnboardingCompleted?: boolean;
  prayerCircleOnboardingCompleted?: boolean;
  legadoOnboardingCompleted?: boolean; // This will now represent auction onboarding
  role?: 'USER' | 'ADMIN';
  title?: string | null;
  linkedin?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  identityVerified?: boolean;
  preferredLanguage?: string | null;
  preferredModel?: string | null;
  preferredBibleVersion?: BibleVersion | null;
  favoriteArmorIds?: string[];
  congregationId?: string | null;
  congregationStatus?: 'MEMBER' | 'PENDING' | 'ADMIN' | 'NONE';
  goals?: string[]; // IDs dos objetivos
  topics?: string[]; // IDs dos tópicos
  aiCredits?: number;
  visibleNavItems?: string[];
}

export interface Recommendation {
    id: string;
    authorName: string;
    authorTitle: string;
    authorAvatar: string;
    text: string;
    videoUrl?: string;
}

export interface Congregation {
  id: string;
  name: string;
  city: string;
  pastorName: string;
  admins: { [userId: string]: boolean };
  memberCount: number;
  inviteCode: string;
  createdAt: Timestamp;
  createdBy: string;
}

export interface CongregationMember {
  id: string; // Same as userId
  displayName: string;
  photoURL: string | null;
  joinedAt?: Timestamp;
  requestedAt?: Timestamp;
  status: 'PENDING' | 'MEMBER' | 'ADMIN';
}

export type PostType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'BACKGROUND_TEXT' | 'BIBLE_VERSE';

export interface TextContent {
  text: string;
}

export interface ImageContent {
  text: string;
  imageUrl: string;
  thumbnailUrl?: string; // Opcional, gerado por uma função
}

export interface VideoContent {
  text: string;
  videoUrl: string;
  videoId: string;
  thumbnailUrl?: string;
}

export interface BackgroundTextContent {
  text: string;
  backgroundStyle: string; // ex: 'gradient_blue'
}

export interface BibleVerseContent {
  text: string; // The verse text
  reference: string;
  version: string;
  theme?: string; // e.g., "hope", "faith"
}


export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorPhotoURL: string | null;
  createdAt: Timestamp;
  postType: PostType;
  content: TextContent | ImageContent | VideoContent | BackgroundTextContent | BibleVerseContent;
  likeCount: number;
  commentCount: number;
  likes?: string[];
}

export interface Comment {
    id: string;
    authorId: string;
    authorName: string;
    authorPhotoURL: string | null;
    text: string;
    createdAt: Timestamp;
    parentCommentId?: string | null; // ID of the parent comment if this is a reply
    replyCount: number;
}


export interface Like {
  // The document ID will be the userId
  likedAt: Timestamp;
}

export interface Prayer {
  id: string;
  userId: string;
  createdAt: Timestamp;
  prayerText: string;
  responseText: string;
  citedVerses: BibleVerse[];
}

// --- Tipos dos Círculos de Oração ---

export interface PrayerCircle {
  id: string;
  name: string;
  description: string;
  isPublic: boolean;
  authorName: string;
  members: string[];
  prayingUsers?: string[];
  inviteCode: string;
  createdAt: Timestamp;
  createdBy: string;
  baseVerse?: string;
}

export interface Victory {
  id: string;
  circleId: string;
  circleName: string;
  testimony: string;
  recordedBy: string; // userId of moderator
  recordedByName: string;
  recordedAt: Timestamp;
  amenCount: number;
  usersWhoSaidAmen?: string[];
}


export interface PrayerRequest {
  id: string;
  circleId: string;
  authorId: string;
  authorName: string;
  text: string;
  prayingUsers: string[];
  createdAt: Timestamp;
}


// --- Tipos da Ponte da Esperança ---

export const SharedContentSchema = z.object({
  title: z.string().describe("Um título curto e acolhedor para a página"),
  opening: z.string().describe("Um parágrafo de abertura que mostra empatia pelo problema, sem mencioná-lo diretamente."),
  sections: z.array(z.object({
    verse: z.string().describe("A referência do versículo. Ex: 'Jeremias 29:11'"),
    verse_text: z.string().describe("O texto do versículo."),
    bible_version: z.string().describe("A versão da Bíblia do texto do versículo. Ex: 'NVI'"),
    explanation: z.string().describe("Uma breve explicação ou aplicação do versículo.")
  })),
  conclusion: z.string().describe("Um parágrafo de conclusão com uma palavra de encorajamento e uma pergunta suave para reflexão pessoal.")
});
export type SharedContent = z.infer<typeof SharedContentSchema>;

export interface SharedContentDocument {
    id: string;
    creatorId: string;
    createdAt: Timestamp;
    problemDescription: string;
    content: SharedContent;
    status: 'ACTIVE' | 'DELETED';
    viewCount: number;
    isLetter?: boolean;
    recipientName?: string | null;
    senderName?: string | null;
}

// --- Tipos da Jornada de Sentimentos ---
export interface FeelingJourneyStep {
  stepNumber: number;
  emotionBefore: string;
  userReportText: string;
  aiResponseText: string;
  citedVerses: BibleVerse[];
  emotionAfter: string;
}

export interface FeelingJourney {
  id: string;
  userId: string;
  createdAt: Timestamp;
  status: 'COMPLETED' | 'INTERRUPTED';
  initialEmotion: string;
  finalEmotion: string;
  steps: FeelingJourneyStep[];
}

// --- Tipos de Notificações ---

export type NotificationType = 'NEW_POST' | 'COMMENT_LIKE' | 'POST_LIKE' | 'REPLY' | 'NEW_COMMENT' | 'CONGREGATION_APPROVAL';

export interface Notification {
  id: string;
  recipientId: string;
  actorId: string;
  actorName: string;
  actorPhotoURL: string | null;
  type: NotificationType;
  entityId: string; // e.g., postId, commentId
  entityPath: string; // e.g., /community/congregationId
  isRead: boolean;
  createdAt: Timestamp;
}

export interface UserPushToken {
    id: string; // Document ID (can be the token itself for simplicity)
    userId: string;
    token: string;
    platform: 'web' | 'ios' | 'android';
    createdAt: Timestamp;
}

export interface CongregationReport {
  id: string;
  congregationId: string;
  reportedPostId: string;
  reporterId: string;
  reason?: string;
  status: 'PENDING' | 'RESOLVED';
  createdAt: Timestamp;
}

// --- Tipos de Artigos (Blog) ---
export interface Article {
  id: string;
  title: string;
  slug: string;
  content: string; // Markdown
  excerpt: string;
  coverImageUrl: string | null;
  authorId: string;
  authorName: string;
  authorPhotoURL: string | null;
  status: 'draft' | 'published';
  createdAt: Timestamp;
  updatedAt: Timestamp;
  publishedAt?: Timestamp;
}

// --- Tipos do Portal Administrativo ---
export type ContentType = 'MARKDOWN' | 'VIDEO_URL' | 'ARTICLE_URL' | 'IMAGE_URL';

export interface Content {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  contentType: ContentType;
  contentValue: string; // Markdown text, video URL, article URL, or image URL
  authorId: string;
  authorName: string;
  tags?: string[];
  status: 'DRAFT' | 'PUBLISHED';
  createdAt: Timestamp;
  updatedAt: Timestamp;
  publishedAt: Timestamp | null;
  viewCount?: number;
}


export interface Suggestion {
  id: string;
  text: string;
  submittedBy: string; // UserID
  submittedAt: Timestamp;
  status: 'NEW' | 'VIEWED' | 'ARCHIVED' | 'ACTIONED';
}


// --- Tipos do Módulo de Leilões ---

export interface Auction {
  id: string;
  itemName: string;
  itemDescription: string;
  startingBid: number;
  currentBid: number;
  highestBidderId: string | null;
  buyNowPrice?: number | null;
  imageUrl?: string | null;
  videoUrl?: string | null;
  status: 'DRAFT' | 'OPEN' | 'SOLD' | 'CLOSED';
  ownerId: string;
  winnerId?: string | null;
  createdAt: Timestamp;
  endsAt: Timestamp;
}

export interface Bid {
    id: string;
    auctionId: string;
    bidderId: string;
    bidderName: string;
    amount: number;
    createdAt: Timestamp;
}


export interface ConcentrationSession {
    id: string;
    userId: string;
    duration: number; // in milliseconds
    mode: 'breathing' | 'countdown';
    level: number | null; // e.g., the starting number for countdown
    createdAt: Timestamp;
}


// === AI Flow Schemas and Types ===
const BaseAiInputSchema = z.object({
    model: z.string().optional().describe("The AI model to use, e.g. 'gemini-1.5-pro'."),
    language: z.string().optional().describe('The language code for the response (e.g., "pt", "en").'),
});

const ChatPartSchema = z.object({
  text: z.string(),
});

const ChatHistoryItemSchema = z.object({
    role: z.enum(['user', 'model']),
    parts: z.array(ChatPartSchema),
});
export type ChatHistoryItem = z.infer<typeof ChatHistoryItemSchema>;


// From: bible-chat-response.ts
export const BibleChatResponseInputSchema = BaseAiInputSchema.extend({
  user_question: z.string().describe("The user's question or message."),
  bible_version_name: z.string().optional().describe('The preferred Bible version name (e.g., "NVI", "ACF").'),
  history: z.array(ChatHistoryItemSchema).optional().describe('The recent chat history.'),
  userId: z.string(),
  messageId: z.string(),
});
export type BibleChatResponseInput = z.infer<typeof BibleChatResponseInputSchema>;

export const BibleChatResponseOutputSchema = z.object({
    response: z.string().describe('The main, helpful response to the user.'),
    verses: z.array(z.object({
        reference: z.string().describe('The reference of the verse. Ex: "João 3:16"'),
        text: z.string().describe("The full text of the verse."),
        bibleVersion: z.string().optional().describe("The Bible version of the verse text."),
    })).describe('An array of relevant bible verses.'),
});
export type BibleChatResponseOutput = z.infer<typeof BibleChatResponseOutputSchema>;


// From: guided-meditation-generation.ts
export const MeditationQuestionsInputSchema = BaseAiInputSchema.extend({
  bible_verse: z.string().describe('The Bible verse for meditation.'),
});
export type MeditationQuestionsInput = z.infer<typeof MeditationQuestionsInputSchema>;

export const MeditationQuestionsOutputSchema = z.object({
  questions: z.array(z.string()).describe('An array of three reflection questions.'),
});
export type MeditationQuestionsOutput = z.infer<typeof MeditationQuestionsOutputSchema>;

// From: prayer-reflection.ts
export const ProcessPrayerInputSchema = BaseAiInputSchema.extend({
  prayerText: z.string().describe('The transcribed text of the user\'s prayer.'),
});
export type ProcessPrayerInput = z.infer<typeof ProcessPrayerInputSchema>;


// From: study-plan-generation.ts
export const StudyPlanInputSchema = BaseAiInputSchema.extend({
  topic: z.string().describe('The topic for the Bible study plan.'),
});
export type StudyPlanInput = z.infer<typeof StudyPlanInputSchema>;

export const StudyPlanTaskSchema = z.object({
  day: z.number().describe('The day number of the task (1-7).'),
  verseReference: z.string().describe('The Bible verse reference for the day.'),
  description: z.string().describe('A brief description or reflection task.'),
});

export const StudyPlanOutputSchema = z.object({
  title: z.string().describe('The title of the study plan.'),
  tasks: z.array(StudyPlanTaskSchema).describe('An array of daily tasks for the study plan.'),
});
export type StudyPlanOutput = z.infer<typeof StudyPlanOutputSchema>;

// From: chapter-summary-generation.ts
export const ChapterSummaryInputSchema = BaseAiInputSchema.extend({
  chapterText: z.string().describe('The full text of the Bible chapter.'),
});
export type ChapterSummaryInput = z.infer<typeof ChapterSummaryInputSchema>;

export const ChapterSummaryOutputSchema = z.object({
  summary: z.string().describe('The generated summary of the chapter.'),
});
export type ChapterSummaryOutput = z.infer<typeof ChapterSummaryOutputSchema>;

// From: shareable-content-generation.ts
export const GenerateShareableContentInputSchema = BaseAiInputSchema.extend({
  problemDescription: z.string().describe('The problem description provided by the user.'),
  recipientName: z.string().optional().describe("The name of the person receiving the letter, for personalization."),
  bibleVersion: z.string().optional().describe('The preferred Bible version (e.g., "NVI", "ACF").'),
});
export type GenerateShareableContentInput = z.infer<typeof GenerateShareableContentInputSchema>;

// The output is the content object itself.
export const GenerateShareableContentOutputSchema = z.object({
  title: z.string().describe("Um título curto e acolhedor para a página"),
  opening: z.string().describe("Um parágrafo de abertura que mostra empatia pelo problema, sem mencioná-lo diretamente."),
  sections: z.array(z.object({
    verse: z.string().describe("A referência do versículo. Ex: 'Jeremias 29:11'"),
    verse_text: z.string().describe("O texto do versículo."),
    bible_version: z.string().describe("A versão da Bíblia do texto do versículo. Ex: 'NVI'"),
    explanation: z.string().describe("Uma breve explicação ou aplicação do versículo.")
  })),
  conclusion: z.string().describe("Um parágrafo de conclusão com uma palavra de encorajamento e uma pergunta suave para reflexão pessoal.")
});
export type GenerateShareableContentOutput = z.infer<typeof GenerateShareableContentOutputSchema>;


// From: feeling-journey-flow.ts
export const ProcessFeelingReportInputSchema = BaseAiInputSchema.extend({
  emotion: z.string().describe("The user's selected emotion."),
  reportText: z.string().describe("The user's voice report explaining their feeling."),
  bibleVersion: z.string().optional().describe('The preferred Bible version (e.g., "NVI", "ACF").'),
});
export type ProcessFeelingReportInput = z.infer<typeof ProcessFeelingReportInputSchema>;

export const ProcessFeelingReportOutputSchema = z.object({
    responseText: z.string().describe('A pastoral, Bible-based reflection on the user\'s feeling.'),
    citedVerses: z.array(z.object({
        reference: z.string().describe('The reference of the verse. Ex: "João 3:16"'),
        text: z.string().describe("The full text of the verse."),
        bibleVersion: z.string().describe("The Bible version of the verse text."),
    })).describe('An array of relevant bible verses.'),
});
export type ProcessFeelingReportOutput = z.infer<typeof ProcessFeelingReportOutputSchema>;

// From: explain-passage-flow.ts
export const ExplainPassageInputSchema = BaseAiInputSchema.extend({
  passage: z.string().describe("The biblical passage to be explained."),
});
export type ExplainPassageInput = z.infer<typeof ExplainPassageInputSchema>;

export const ExplainPassageOutputSchema = z.object({
  explanation: z.string().describe("A clear and concise explanation of the passage."),
});
export type ExplainPassageOutput = z.infer<typeof ExplainPassageOutputSchema>;


// From: battle-plan-generation-flow.ts
export const GenerateBattlePlanInputSchema = BaseAiInputSchema.extend({
  problemDescription: z.string().describe('The problem description provided by the user.'),
  durationDays: z.number().describe('The exact number of days the plan should last.'),
  missionsPerDay: z.number().describe('The exact number of missions to generate for each day.'),
});
export type GenerateBattlePlanInput = z.infer<typeof GenerateBattlePlanInputSchema>;

export const AiMissionSchema = z.object({
    day: z.number(),
    title: z.string(),
    type: z.enum(["BIBLE_READING", "PRAYER_SANCTUARY", "FEELING_JOURNEY", "CONFESSION", "JOURNAL_ENTRY", "FAITH_CONFESSION", "YOUTUBE_VIDEO"]),
    content: z.object({
        verse: z.string().optional().nullable(),
    }),
    leaderNote: z.string().optional().nullable(),
});
export type AiMission = z.infer<typeof AiMissionSchema>;

export const GenerateBattlePlanOutputSchema = z.object({
  title: z.string(),
  description: z.string(),
  durationDays: z.number(),
  missions: z.array(AiMissionSchema),
});
export type GenerateBattlePlanOutput = z.infer<typeof GenerateBattlePlanOutputSchema>;


// Legado Automation Flow - DEPRECATED
export const LegadoAutomationInputSchema = z.object({
    uid: z.string(),
    boardId: z.string(),
    taskId: z.string(),
});
export type LegadoAutomationInput = z.infer<typeof LegadoAutomationInputSchema>;

export const LegadoAutomationOutputSchema = z.object({
    success: z.boolean(),
    message: z.string(),
});
export type LegadoAutomationOutput = z.infer<typeof LegadoAutomationOutputSchema>;


// --- Tipos de Estudos (Admin) ---

export interface Study {
  id: string;
  title: string;
  content: string; // Markdown
  audioUrl: string;
  thumbnailUrl: string | null;
  authorId: string;
  authorName: string;
  status: 'DRAFT' | 'PUBLISHED';
  createdAt: Timestamp;
  updatedAt: Timestamp;
  publishedAt: Timestamp | null;
  tags?: string[];
  viewCount?: number;
  reactions?: { [key: string]: string[] }; // e.g., { love: [uid1, uid2], insightful: [uid3] }
  metaTags?: string[];
  practicalChallenge?: string | null;
}

export const ArmorWeaponSchema = z.object({
  id: z.string(),
  verseReference: z.string(),
  verseText: z.string(),
  bibleVersion: z.string(),
});
export type ArmorWeapon = z.infer<typeof ArmorWeaponSchema>;

export interface Armor {
  id: string;
  userId: string;
  authorName: string | null;
  authorPhotoURL: string | null;
  originalArmorId?: string; // ID of the shared armor it was copied from
  name: string;
  description?: string;
  weapons: ArmorWeapon[];
  isShared: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// --- Tipos de Planos de Batalha (Centro de Treinamento) ---
export type MissionType = 'BIBLE_READING' | 'PRAYER_SANCTUARY' | 'FEELING_JOURNEY' | 'CONFESSION' | 'JOURNAL_ENTRY' | 'FAITH_CONFESSION' | 'YOUTUBE_VIDEO';
export type MissionFeeling = 'GRATEFUL' | 'CHALLENGED' | 'PEACEFUL' | 'STRENGTHENED' | 'SKIPPED';

export interface Mission {
    id: string;
    day: number;
    title: string;
    type: MissionType;
    content: {
        path: string; // Path to the page, e.g., '/bible'
        completionQueryParam?: string | null; // Query param to add to URL, e.g., 'mission=true'
        verse?: string | null; // Bible reference or YouTube URL
        details?: any | null; // Extra details, e.g., {book, chapter, startVerse, endVerse}
    };
    leaderNote?: string | null;
}

export interface BattlePlan {
  id: string;
  title: string;
  description: string;
  coverImageUrl: string;
  durationDays: number;
  missions: Mission[];
  creatorId: string;
  creatorName: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface UserBattlePlan {
    id: string; // Corresponds to the BattlePlan ID
    userId: string;
    planId: string;
    planTitle: string;
    planCoverImageUrl: string;
    planCreatorId: string;
    startDate: Timestamp;
    status: 'IN_PROGRESS' | 'COMPLETED';
    progressPercentage: number;
    consentToShareProgress: boolean;
    completedMissionIds: string[];
}

export interface MissionLog {
  id: string;
  userId: string;
  planId: string;
  missionId: string;
  planTitle: string;
  missionTitle: string;
  completedAt: Timestamp;
  feeling: MissionFeeling;
}

export interface BibleBook {
  abbrev: { pt: string; en: string };
  author: string;
  chapters: number;
  group: string;
  name: string;
  testament: string;
  id?: string;
}

export interface BibleChapter {
    book: BibleBook;
    chapter: {
        number: number;
        verses: number;
    };
    verses: {
        number: number;
        text: string;
    }[];
}
  

// DEPRECATED LEGADO TYPES
export interface LegadoAgent {
    id: string;
    name: string;
    prompt: string;
    icon: string;
    creatorId: string;
    createdAt: Timestamp;
}
export interface LegadoProcess {
    id: string;
    name: string;
    stages: LegadoStage[];
    creatorId: string;
    createdAt: Timestamp;
}
export interface LegadoStage {
    id: string;
    name: string;
    type: 'MANUAL' | 'AUTOMATED';
    agentIds: string[];
    webhookUrl: string | null;
    directPrompt?: string | null;
}
export interface AutomationResult {
  stageId: string;
  stageName: string;
  output: string;
  error: string | null;
  completedAt: Timestamp | FieldValue;
}
export interface LegadoTask {
    id: string;
    title: string;
    stageId: string;
    automationStatus: 'IDLE' | 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
    automationInput: string | null;
    automationResults: AutomationResult[];
    assignedTo: string | null;
    createdAt: Timestamp;
    n8nExecutionId: string | null;
    automationType?: 'MANUAL' | 'FULL_PROCESS' | 'SINGLE_STEP' | 'SINGLE_AGENT';
    selectedProcessId?: string;
    selectedStepId?: string;
    selectedAgentId?: string;
}

export interface LegadoBoard {
    id: string;
    name: string;
    purpose: string | null;
    processId: string;
    ownerId: string;
    createdAt: Timestamp;
}
