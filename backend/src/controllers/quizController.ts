// ─── Quiz Controller ──────────────────────────────────────────────────────────
// POST /api/quiz/submit
// Accepts vataScore, pittaScore, kaphaScore. Saves DoshaResult.
// If user is authenticated, also updates their HealthProfile.dominantDosha.

import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

const quizSchema = z.object({
  vataScore: z.number().int().min(0).max(30),
  pittaScore: z.number().int().min(0).max(30),
  kaphaScore: z.number().int().min(0).max(30),
});

type DoshaType = 'VATA' | 'PITTA' | 'KAPHA' | 'TRIDOSHIC';

function calculateDominantDosha(v: number, p: number, k: number): DoshaType {
  const max = Math.max(v, p, k);
  const leaders = [v === max, p === max, k === max].filter(Boolean).length;
  if (leaders > 1) return 'TRIDOSHIC';
  if (v === max) return 'VATA';
  if (p === max) return 'PITTA';
  return 'KAPHA';
}

const DOSHA_CONTENT: Record<DoshaType, {
  name: string; emoji: string; tagline: string;
  description: string; dietTips: string[]; lifestyleTips: string[];
}> = {
  VATA: {
    name: 'Vata', emoji: '💨', tagline: 'The Air & Space Dosha',
    description: 'You are creative, quick-thinking, and full of energy. Vata types are natural communicators with a light, slender build. When balanced, you are enthusiastic and vivacious; when imbalanced, you can feel anxious or scattered.',
    dietTips: [
      'Favour warm, oily, heavy foods',
      'Eat ghee, sesame oil, warm soups',
      'Avoid raw vegetables and cold drinks',
      'Drink warm water and herbal teas',
      'Eat at regular, consistent times',
    ],
    lifestyleTips: [
      'Follow a regular daily routine (Dinacharya)',
      'Warm oil self-massage (Abhyanga) daily',
      'Gentle yoga, walking, swimming',
      'Go to bed before 10 PM',
      'Avoid excess travel and stimulation',
    ],
  },
  PITTA: {
    name: 'Pitta', emoji: '🔥', tagline: 'The Fire & Water Dosha',
    description: 'You are ambitious, focused, and driven. Pitta types have strong digestion, a medium build, and a sharp, penetrating intellect. When balanced, you are leaders; when out of balance, you may experience irritability or inflammation.',
    dietTips: [
      'Favour cool, sweet, and bitter foods',
      'Eat cucumbers, coconut, coriander',
      'Avoid spicy, sour, and fermented foods',
      'Drink coconut water and fresh juices',
      'Do not skip meals — strong digestion needs fuel',
    ],
    lifestyleTips: [
      'Spend time in nature, especially near water',
      'Coconut oil massage (cooling)',
      'Moderate exercise — swimming, cycling',
      'Avoid overworking and competitive stress',
      'Meditate to cool the mind',
    ],
  },
  KAPHA: {
    name: 'Kapha', emoji: '🌊', tagline: 'The Earth & Water Dosha',
    description: 'You are calm, nurturing, and grounded. Kapha types have a sturdy build, smooth skin, and deep loyalty. When balanced, you radiate love and stability; when imbalanced, you may feel heavy, sluggish, or unmotivated.',
    dietTips: [
      'Favour light, dry, and spicy foods',
      'Eat legumes, leafy greens, ginger, turmeric',
      'Avoid heavy dairy, sweets, and fried foods',
      'Drink warm water with lemon and ginger',
      'Eat smaller portions — avoid overeating',
    ],
    lifestyleTips: [
      'Exercise vigorously every day',
      'Dry brushing (Garshana) to stimulate circulation',
      'Wake up before 6 AM',
      'Seek new experiences and stimulation',
      'Avoid daytime napping',
    ],
  },
  TRIDOSHIC: {
    name: 'Tridoshic', emoji: '✨', tagline: 'The Balanced Dosha',
    description: 'You are beautifully balanced — a rare and auspicious constitution! You share traits of all three doshas — the creativity of Vata, the ambition of Pitta, and the calm of Kapha. Your primary goal is to maintain this harmony.',
    dietTips: [
      'Eat seasonally — adjust diet with the weather',
      'Favour whole, freshly cooked meals',
      'Eat all six tastes (sweet, sour, salty, pungent, bitter, astringent)',
      'Stay hydrated with warm water throughout the day',
      'Avoid processed and packaged foods',
    ],
    lifestyleTips: [
      'Follow a consistent daily routine',
      'Practice moderate exercise year-round',
      'Adjust your lifestyle based on the season',
      'Daily meditation and pranayama',
      'Get 7–8 hours of sleep',
    ],
  },
};

export const submitQuiz = async (req: Request, res: Response) => {
  try {
    const { vataScore, pittaScore, kaphaScore } = quizSchema.parse(req.body);
    const dominantDosha = calculateDominantDosha(vataScore, pittaScore, kaphaScore);

    // Save DoshaResult if user is authenticated
    const userId = (req as any).user?.id;
    if (userId) {
      await prisma.doshaResult.create({
        data: { userId, vataScore, pittaScore, kaphaScore, dominantDosha },
      });

      // Update their HealthProfile
      await prisma.healthProfile.upsert({
        where: { userId },
        update: { dominantDosha },
        create: { userId, dominantDosha },
      });
    }

    // Get 6 recommended products for this dosha
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        doshaType: { in: [dominantDosha, 'TRIDOSHIC'] },
      },
      take: 6,
      orderBy: { isFeatured: 'desc' },
      select: {
        id: true, name: true, slug: true,
        price: true, discountPrice: true,
        imageUrls: true, doshaType: true, category: true,
      },
    });

    const content = DOSHA_CONTENT[dominantDosha];

    res.status(200).json({
      success: true,
      data: {
        dominantDosha,
        vataScore,
        pittaScore,
        kaphaScore,
        ...content,
        recommendedProducts: products,
      },
    });
  } catch (err: any) {
    if (err?.name === 'ZodError') {
      return res.status(400).json({ success: false, error: err.errors[0].message });
    }
    console.error('Quiz submit error:', err);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};
