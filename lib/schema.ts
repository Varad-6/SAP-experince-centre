import { z } from 'zod';

export const PillarIdSchema = z.enum(['p1', 'p2', 'p3', 'p4', 'p5']);

export const CardTypeSchema = z.enum([
  'hook',
  'challenge',
  'solution',
  'live-ui',
  'workflow',
  'tech-stack',
  'impact',
  'cta',
]);

export const HotspotSchema = z.object({
  x: z.number(),
  y: z.number(),
  label: z.string(),
  tooltip: z.string(),
});

export const WorkflowStepSchema = z.object({
  step: z.number(),
  title: z.string(),
  desc: z.string(),
  sapAction: z.string(),
});

export const TechChipSchema = z.object({
  layer: z.string(),
  tech: z.string(),
});

export const MetricItemSchema = z.object({
  value: z.string(),
  label: z.string(),
  delta: z.string().optional(),
});

export const CtaActionSchema = z.object({
  label: z.string(),
  type: z.enum(['demo', 'prereq', 'pdf', 'architecture']),
});

export const DescriptionBlockSchema = z.object({
  type: z.enum(['p', 'ul', 'ol']),
  text: z.string().optional(),
  items: z.array(z.string()).optional(),
});

export const CardDescriptionSchema = z.object({
  plain: z.string(),
  blocks: z.array(DescriptionBlockSchema),
  source: z.string(),
  words: z.number(),
});

export const CardSchema = z.object({
  index: z.number().min(0).max(16).optional(),
  id: z.string().optional(),
  type: CardTypeSchema,
  title: z.string(),
  subtitle: z.string().optional(),
  description: z.union([z.string(), CardDescriptionSchema]).nullable().optional(),
  botChat: z.array(z.string()).nullable().optional(),
  botChatMode: z.enum(['verbatim', 'split', 'condensed', 'none']).nullable().optional(),
  badge: z.string().optional(),
  imageUrl: z.string().optional(),
  caption: z.string().optional(),
  botDialogue: z.string(),
  botPose: z.string().optional(),
  stat: z.object({ number: z.string(), label: z.string() }).optional(),
  bullets: z.array(z.string()).optional(),
  legacyFriction: z.array(z.string()).optional(),
  modernFlow: z.array(z.string()).optional(),
  layers: z.array(z.object({ name: z.string(), tech: z.string() })).optional(),
  visual: z.enum(['pain-matrix', 'before-after']).optional(),
  diagram: z
    .object({
      nodes: z.array(z.object({ id: z.string(), label: z.string() })),
      edges: z.array(z.object({ from: z.string(), to: z.string() })),
    })
    .optional(),
  screenshot: z.string().optional(),
  hotspots: z.array(HotspotSchema).optional(),
  steps: z.array(z.any()).optional(),
  chips: z.array(TechChipSchema).optional(),
  metrics: z.array(z.any()).optional(),
  actions: z.array(CtaActionSchema).optional(),
}).passthrough();

export const ContactSchema = z.object({
  name: z.string(),
  role: z.string(),
  email: z.string(),
  phone: z.string().optional(),
  teamsUrl: z.string().optional(),
});

export const ClosingSchema = z.object({
  liveDemoInfo: z.string().optional(),
  feedbackUrl: z.string().optional(),
  contact: ContactSchema.optional(),
});

export const TierItemSchema = z.object({
  name: z.string(),
  text: z.string().optional(),
});

export const TierLifecycleStepSchema = z.object({
  step: z.number(),
  title: z.string(),
  bullets: z.array(z.string()),
});

export const TierSchema = z.object({
  tier: z.number(),
  name: z.string(),
  tag: z.string().optional(),
  tint: z.enum(['blue', 'white']).optional(),
  icon: z.string().optional(),
  text: z.string().optional(),
  items: z.array(TierItemSchema).optional(),
  components: z.array(z.string()).optional(),
  lifecycleTitle: z.string().optional(),
  lifecycle: z.array(TierLifecycleStepSchema).optional(),
});

export const TopologyNodeSchema = z.object({
  id: z.string(),
  tier: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  label: z.string(),
  sublabel: z.string(),
  detail: z.string(),
  sapArtifact: z.string().optional(),
});

export const TopologyEdgeSchema = z.object({
  from: z.string(),
  to: z.string(),
  protocol: z.string(),
});

export const TopologyFlowStepSchema = z.object({
  step: z.number(),
  title: z.string(),
  summary: z.string(),
  activeNodes: z.array(z.string()),
  protocol: z.string().optional(),
});

export const ArchitectureTopologySchema = z.object({
  boundaryNote: z.string(),
  nodes: z.array(TopologyNodeSchema).min(3).max(12),
  edges: z.array(TopologyEdgeSchema).min(2),
  flowSteps: z.array(TopologyFlowStepSchema).min(2).max(5).optional(),
});

export const ArchitectureSchema = z.object({
  badge: z.string(),
  title: z.string(),
  subtitle: z.string(),
  summary: z.string().optional(),
  tiers: z.array(TierSchema),
  topology: ArchitectureTopologySchema.optional(),
  chipsTitle: z.string().optional(),
  chips: z.array(z.string()).optional(),
  diagram: z.string().optional(),
  benefitsTitle: z.string().optional(),
  benefits: z.array(z.string()).optional(),
});

export const VideoDemoSchema = z.object({
  url: z.string(),
  title: z.string().optional(),
  poster: z.string().optional(),
  duration: z.string().optional(),
});

export const DemoBriefingSchema = z.object({
  problemHeadline: z.string(),
  problemSummary: z.string(),
  problemPoints: z.array(z.string()).min(1),
  solutionHeadline: z.string(),
  solutionSummary: z.string(),
  solutionPoints: z.array(z.string()).min(1),
  botDialogue: z.string(),
});

export const AppContentSchema = z.object({
  slug: z.string(),
  pillarId: PillarIdSchema,
  title: z.string(),
  heroHeadline: z.string(),
  intro: z.string().optional(),
  basicIntro: z.string().optional(),
  sapComponents: z.array(z.string()),
  hasContent: z.boolean().default(true),
  briefing: DemoBriefingSchema.optional(),
  cards: z.array(CardSchema).min(1).max(24),
  contact: ContactSchema.optional(),
  closing: ClosingSchema.optional(),
  architecture: ArchitectureSchema.optional(),
  videoDemo: VideoDemoSchema.optional(),
});

export const PillarSchema = z.object({
  id: PillarIdSchema,
  accent: z.string(),
  title: z.string(),
  tagline: z.string(),
  icon: z.string(),
  order: z.number(),
  solutionCount: z.number(),
  comingSoon: z.boolean().optional(),
});

export const SolutionSummarySchema = z.object({
  slug: z.string(),
  pillarId: PillarIdSchema,
  title: z.string(),
  oneLiner: z.string(),
  tags: z.array(z.string()),
  roiMetric: z.string(),
  featured: z.boolean().default(false),
  hasFullDemo: z.boolean().default(false),
  videoUrl: z.string().optional(),
  videoTitle: z.string().optional(),
  videoDuration: z.string().optional(),
});

export const SiteSchema = z.object({
  brand: z.string(),
  subBrand: z.string(),
  heroTitle: z.string().optional(),
  heroSubtitle: z.string().optional(),
  tagline: z.string().optional(),
  sub: z.string().optional(),
  botName: z.string().optional(),
  introLines: z.array(z.string()).optional(),
  defaultContact: ContactSchema.optional(),
  stats: z.array(z.object({ value: z.string(), label: z.string() })),
  footer: z.object({
    copyright: z.string(),
    links: z.array(z.object({ label: z.string(), href: z.string() })),
  }),
});

export type DemoBriefingData = z.infer<typeof DemoBriefingSchema>;
export type TopologyNodeData = z.infer<typeof TopologyNodeSchema>;
export type TopologyEdgeData = z.infer<typeof TopologyEdgeSchema>;
export type TopologyFlowStepData = z.infer<typeof TopologyFlowStepSchema>;
export type ArchitectureTopologyData = z.infer<typeof ArchitectureTopologySchema>;
export type ArchitectureData = z.infer<typeof ArchitectureSchema>;
export type TierData = z.infer<typeof TierSchema>;
export type TierItemData = z.infer<typeof TierItemSchema>;
export type TierLifecycleStepData = z.infer<typeof TierLifecycleStepSchema>;
export type AppContent = z.infer<typeof AppContentSchema>;
export type Pillar = z.infer<typeof PillarSchema>;
export type SolutionSummary = z.infer<typeof SolutionSummarySchema>;
