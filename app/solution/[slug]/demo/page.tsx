import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import * as fs from 'fs';
import path from 'path';
import solutionsData from '@/content/solutions.json';
import { AppContentSchema } from '@/lib/schema';
import { SlideDeck } from '@/components/demo/SlideDeck';

export function generateStaticParams() {
  return solutionsData.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sol = solutionsData.find((s) => s.slug === slug);
  if (!sol) return {};
  return {
    title: `${sol.title}: Interactive Demo | AIS Experience Centre`,
    description: sol.oneLiner,
  };
}

export default async function DemoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const appFilePath = path.join(process.cwd(), 'content', 'apps', `${slug}.json`);

  if (!fs.existsSync(appFilePath)) {
    notFound();
  }

  const raw = fs.readFileSync(appFilePath, 'utf8');
  const appData = AppContentSchema.parse(JSON.parse(raw));

  return <SlideDeck appData={appData} slug={slug} />;
}
