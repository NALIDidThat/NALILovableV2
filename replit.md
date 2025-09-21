# NALI Personal Growth Platform

## Overview
NALI is a dynamic Telegram mini-app that transforms personal growth into an engaging, blockchain-powered social challenge platform. It offers comprehensive accountability tracking, XP-based gamification, milestone progression, and AI-driven coaching through the NALI assistant. The platform aims to provide a unique and motivating experience for users to achieve their personal development goals.

## User Preferences
- Prefers ambient/haptic sounds over musical tones for UI feedback
- Wants clean white backgrounds instead of dark theme elements (updated Settings page to use bg-white)
- Values mobile-first design with proper touch targets
- Appreciates subtle, modern UI interactions
- Prefers streamlined interfaces - removed detailed milestone breakdown from StreakTracker for cleaner design

## System Architecture

### UI/UX Decisions
The platform features a modern, mobile-first responsive design utilizing Tailwind CSS and Framer Motion for animations. Key UI/UX decisions include:
- **Clean White Backgrounds:** Consistent use of white backgrounds across components for a clean aesthetic.
- **Interactive Elements:** Extensive use of hover effects, spring animations, and subtle scaling for enhanced interactivity.
- **Visual Hierarchy:** Clear visual distinction between different information types using color-coded sections, gradient backgrounds, and icon containers.
- **Gamified Design:** Space-themed XP progression, rarity-based achievement badges, and interactive game elements (e.g., Memory Game).
- **Streamlined Navigation:** Intuitive navigation patterns, comprehensive "NotFound" pages, and clear call-to-actions to prevent dead ends.
- **Conversational UI:** Guided multi-step flows for onboarding and activity creation (e.g., Create Experience page).

### Technical Implementations
- **Gamification Engine:** Comprehensive XP system with 15-level ranking (Recruit to Cosmic Legend), dynamic XP earning, streak tracking, and achievement badges with rarity classifications.
- **Activity Management:** A unified Activity Hub for creating, generating (AI-powered), browsing, and tracking various activity types (Journeys, Challenges, Experiences, Tasks) with detailed milestone progression.
- **Personalized Onboarding:** A 7-step onboarding flow collects user preferences for AI-driven activity recommendations based on personality, interests, and goals.
- **Partnership System:** Multi-partner accountability with real-time synchronization, invitation management, shared progress tracking, motivational messaging, and activity feeds.
- **Telegram Bot Integration:** Native Telegram bot commands for activity management, progress tracking, partnership invitations, AI coaching, daily tips, and a space-themed memory game.
- **AI-Powered Features:** NALI AI assistant for coaching, SMART goal setting, activity generation, and personalized recommendations.
- **Real-time Synchronization:** Extensive use of query invalidation and background refetching to ensure real-time data consistency across the mini-app and Telegram bot.
- **Sound System:** Ambient and haptic-inspired sound effects for UI feedback, replacing musical tones.

### Feature Specifications
- **XP System:** 15-level space-themed ranking, XP earning for various actions (login, milestones, groups), XP multipliers, and prestige handling.
- **Milestone Tracking:** Real-time tracking with sequential progression, status indicators, and completion celebrations.
- **Achievements:** Unified rarity system (Common, Rare, Epic, Legendary), progress tracking, and unlock modals.
- **Social Features:** Accountability partnerships, social activity feeds, commenting, and reaction systems.
- **Wallet Integration:** Solana blockchain wallet integration (Phantom, Solflare, Backpack) for balance display (transaction features are "coming soon").

### System Design Choices
- **Frontend Framework:** React with TypeScript.
- **Backend:** Express.js with PostgreSQL.
- **Routing:** Wouter for client-side routing.
- **Styling:** Tailwind CSS with mobile-first approach.
- **Animations:** Framer Motion for interactive UI.
- **Authentication:** Privy with Telegram integration.
- **Database Schema:** Expanded to support gamification, partnerships, onboarding preferences, and group functionality.

## External Dependencies
- **Privy:** For user authentication and Telegram integration.
- **PostgreSQL:** Primary database for storing application data.
- **Solana Blockchain:** For wallet integration and future blockchain-powered features.
- **OpenAI GPT-4o:** Powers the AI chat system and AI-driven content generation.
- **Telegram API:** For mini-app integration, bot commands, and real-time notifications.
- **Web Audio API:** For ambient sound effects.