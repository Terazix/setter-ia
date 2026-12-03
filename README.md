# Setter IA

Application web faite pendant mon stage, entre juin et août 2025. Elle sert à suivre des prospects contactés sur WhatsApp par une IA, et à reprendre la main sur une conversation quand il le faut.

Le code est publié avec l'accord de l'entreprise.

## Ce qu'on peut faire avec

- voir, filtrer et modifier la liste des prospects
- lire les conversations et répondre directement sur WhatsApp
- couper l'IA pour un prospect précis
- connecter son Google Agenda
- créer un compte, qui doit ensuite être validé par un admin

La liste des prospects se met à jour toute seule grâce au temps réel de Supabase. L'IA tourne à part dans n8n : ce dépôt contient seulement l'application.

Une partie du tableau de bord affiche encore des données d'exemple, et les pages profil et paramètres ne sont pas terminées.

## Technos

Next.js, TypeScript, Tailwind et Supabase. Les messages passent par l'API WhatsApp Business et les mails par Resend.

## Lancer le projet

Il faut Node.js et un projet Supabase. Les tables utilisées sont décrites dans `src/lib/types.ts`.

Copier `.env.example` en `.env.local` et remplir les clés.

Puis :

```
npm install
npm run dev
```
