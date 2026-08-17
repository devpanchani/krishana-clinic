import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

import { z } from 'zod';

const leadSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  age: z.number().optional(),
  concern: z.string().optional(),
  source: z.string().optional(),
});

export const createLead = async (req: Request, res: Response) => {
  try {
    const validatedData = leadSchema.parse(req.body);

    const lead = await prisma.consultationLead.create({
      data: {
        name: validatedData.name,
        phone: validatedData.phone,
        age: validatedData.age,
        concern: validatedData.concern,
        source: validatedData.source || 'IG_STORY',
      },
    });

    res.status(201).json({
      success: true,
      data: lead,
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: error.errors[0].message });
    }
    console.error('Error creating lead:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};
