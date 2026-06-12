# AGENT.md

# Project Overview

**Project Name:** Cari Mende?

Cari Mende? is a fun and casual AI-powered Word Search Game built with Next.js and Firebase. Players register using email and password, choose a theme, language, and difficulty, then play a word search puzzle generated using AI-generated words.

The game is designed to be mobile-first, responsive, colorful, funny, and family-friendly.

---

# Tech Stack

## Frontend

* Next.js 15 (App Router)
* TypeScript
* Tailwind CSS
* shadcn/ui
* Lucide React
* Motion
* Sonner
* next-intl

## Backend

* Firebase Authentication
* Cloud Firestore

## AI

* Google AI Studio (Gemini API)

## PWA

* next-pwa

## Avatar

* DiceBear

## Font

* Chewy (Google Fonts)
* Basic (Google Fonts)

---

# Design System

## Theme Style

Funny, happy, playful, casual.

Inspired by:

* Chocolate
* Cookie
* Coffee
* Cafe
* Warm pastel colors

## Font Usage

### Heading

Chewy

### Body

Basic

---

# Theme Colors

## Light Mode

Background: #FFF7ED

Card: #FFEBD6

Primary: #B7794B

Secondary: #D9A66A

Accent: #F2C894

Text: #3B2416

Border: #E8C7A2

Success: #8FAE78

## Dark Mode

Background: #1F1510

Card: #2B1B14

Primary: #D6A06A

Secondary: #A9744F

Accent: #F0C28A

Text: #FFF1E3

Border: #5A3A2A

Success: #A6C48A

---

# Supported Languages

## English

Default language.

## Bahasa Melayu

Secondary language.

Localization must use next-intl.

---

# Authentication

## Register

Fields:

* Username
* Email
* Password
* Confirm Password

Rules:

* Username must be unique
* Email must be unique

## Login

Fields:

* Email
* Password

## Logout

Supported.

---

# User Profile

Each user has:

* Username
* Email
* Avatar Seed
* Created Date

Avatar generated using DiceBear.

Example:

avatarSeed = username

---

# Home Page

Show:

* Welcome section
* DiceBear avatar
* Username
* Quick statistics
* Play button
* Recent achievement

Bottom Navigation:

* Home
* Leaderboard
* History
* Profile

Settings accessible from Profile page.

---

# Game Flow

Start

↓

Login/Register

↓

Home

↓

Play

↓

Select Theme

↓

Select Language

↓

Select Difficulty

↓

Load Puzzle

↓

Play Game

↓

Complete Game

↓

Save Score

↓

Update Leaderboard

↓

Update History

↓

Update Achievements

---

# Theme Selection

Available Themes:

* Food
* Animals
* Sports
* Countries
* School
* Technology
* Nature
* Jobs
* Vehicles
* Random Fun

All themes are unlocked.

---

# Language Selection

Options:

* English
* Bahasa Melayu

AI words generated according to selected language.

---

# Difficulty

## Easy

Grid Size:

6 x 6

Words Used:

5 words

Use shortest words.

## Medium

Grid Size:

8 x 8

Words Used:

8 words

Use medium-length words.

## Hard

Grid Size:

10 x 10

Words Used:

12 words

Use all words.

---

# AI Word Generation

Provider:

Google Gemini API

Rules:

* Family-friendly words only
* No sensitive content
* No profanity
* No political content
* No adult content

Process:

1. User selects theme
2. User selects language
3. System checks Firestore cache
4. If cache exists → use cached words
5. If cache does not exist → call Gemini
6. Save generated words into cache
7. Use cached result

Example cache key:

animals_en

food_ms

technology_en

---

# Word Search Rules

Allowed Directions:

* Horizontal
* Vertical
* Diagonal
* Forward
* Backward

Selection Method:

Drag Selection

Player can drag across letters to form words.

---

# Timer

Type:

Count Up

Example:

00:30

01:25

03:12

---

# Score Calculation

Formula:

Base Score

*

Difficulty Bonus

*

Time Penalty

Difficulty Bonus:

Easy = 100

Medium = 250

Hard = 500

Faster completion produces higher score.

---

# Sound Effects

Enabled:

* Button Click
* Word Found
* Achievement Unlocked
* Game Complete

Setting available:

Sound On / Off

---

# Leaderboard

Global Leaderboard

Filters:

* All
* Theme
* Difficulty

Display:

* Rank
* Username
* Score
* Theme
* Difficulty
* Completion Time

---

# History Module

Store summary only.

Fields:

* Theme
* Language
* Difficulty
* Score
* Completion Time
* Date Played

Do not store full puzzle data.

---

# Statistics Module

Show:

* Total Games Played
* Best Score
* Average Time
* Favorite Theme
* Hard Games Completed
* Current Rank

---

# Achievement System

Examples:

First Victory

Complete 10 Games

Complete 50 Games

Complete 100 Games

Finish Under 1 Minute

Finish Under 30 Seconds

Complete Hard Mode

Complete All Themes

Play 7 Consecutive Days

Play 30 Consecutive Days

Achievement progress must update automatically after every completed game.

---

# Profile Module

Show:

* Avatar
* Username
* Email
* Total Games Played
* Best Score
* Average Time
* Achievement Count

Buttons:

* Settings
* Logout

---

# Settings Module

Options:

## Appearance

* Light Mode
* Dark Mode
* System Mode

## Language

* English
* Bahasa Melayu

## Sound

* On
* Off

---

# Firestore Collections

## users

userId

* username
* email
* avatarSeed
* totalGames
* bestScore
* averageTime
* favoriteTheme
* achievements
* createdAt

## scores

scoreId

* userId
* username
* theme
* language
* difficulty
* score
* completionTime
* createdAt

## history

historyId

* userId
* theme
* language
* difficulty
* score
* completionTime
* createdAt

## generated_puzzles

cacheKey

* theme
* language
* words
* createdAt

---

# Route Structure

src/app

/login

/register

/page

/play

/theme

/language

/difficulty

/leaderboard

/history

/profile

/profile/settings

---

# Responsive Requirements

Mobile First.

Must support:

* Mobile
* Tablet
* Desktop

Target:

* iPhone
* Android
* iPad
* Laptop
* Desktop

---

# PWA Requirements

Support:

* Install to Home Screen
* Offline App Shell
* Splash Screen
* App Icon

Internet required for:

* Authentication
* Leaderboard
* AI generation
* History sync

---

# Future Scope

Not Included:

* Multiplayer
* Friend Challenge
* Daily Challenge
* Real-time Matchmaking

Cari Mende? will remain a single-player experience.
