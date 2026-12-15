import { z } from 'astro/zod';
import { parse } from 'yaml';
import profileText from '../content/profile.yaml?raw';
import backgroundText from '../content/background.yaml?raw';

const text = z.string().trim().min(1);

export const profile = z.object({
  name: text,
  role: text,
  location: text,
  emails: z.array(z.object({ label: text, address: z.email() })).min(1),
  github: z.url(),
  linkedin: z.url(),
  statement: text,
  specialization: text,
  cv: text.regex(/^\/[\w.-]+\.pdf$/),
}).parse(parse(profileText));

export const background = z.array(z.object({
  organization: text,
  role: text,
  dates: text,
})).parse(parse(backgroundText));

import appointmentsText from '../content/appointments.yaml?raw';
export const appointments = z.array(z.object({
 organization: text, role: text, dates: text,
})).parse(parse(appointmentsText));

import skillsText from '../content/skills.yaml?raw';
export const skills = z.array(z.object({
  category: text,
  items: z.array(text).min(1),
})).parse(parse(skillsText));
