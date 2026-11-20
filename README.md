# OwnWay: AI-Powered Career & Academic Decision Support System 🚀

<p align="center">
  <img src="https://img.shields.io/badge/Research-T%C3%9CB%C4%B0TAK%202209--A%20Candidate-blue?style=for-the-badge" alt="TÜBİTAK 2209-A">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/React%20Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native">
</p>

**OwnWay** is an AI-driven holistic decision support system designed to model **Person-Environment (P-E) Fit** in higher education choices and career planning. Unlike traditional ranking-based systems, OwnWay integrates academic performance with psychometric data and socio-economic preferences to minimize academic dissatisfaction and optimize student success.

---

## 🎯 Vision & Problem Statement
Traditional university preference robots focus solely on numerical rankings, ignoring the psychological and social compatibility between a student and their chosen environment. **OwnWay addresses this gap by:**

* **Reducing Attrition:** Lowering academic drop-out rates caused by mismatched choices.
* **Scientific Assessments:** Integrating validated Psychometric Tests into the decision-making process.
* **MCDM Modeling:** Utilizing *Multi-Criteria Decision Making* to balance academic scores, city living costs, and social requirements.

> [!IMPORTANT]
> This project is being developed at **Zonguldak Bülent Ecevit University** and has been submitted to the **TÜBİTAK 2209-A** (University Students Research Projects Support Program) for evaluation.

---

## 🌟 Key Features

| Feature | Description |
| :--- | :--- |
| **Psychometric Engine** | Scientific tests measuring personality traits and professional inclinations (RIASEC framework). |
| **AI Recommendation** | A hybrid system calculating "Compatibility Scores" for university/department pairs. |
| **Campus Intelligence** | Real-time visualization of cost of living, social amenities, and success trends. |
| **Explainable AI** | Provides transparent reasoning on *why* a specific choice fits the user's profile. |

---

## 🏗️ System Architecture
The system follows a modular architecture as defined in the **Preliminary Design Document (PDD)**:

* **User Profile Management:** Secure and scalable storage for standardized user data.
* **Psychometric Test Module:** A weighted scoring engine transforming responses into quantitative personality maps.
* **Interactive Map Module:** A real-time filtered visualization layer for geographical data.
* **AI Recommendation Module:** The core logic unit executing decision support algorithms and ranking.

---

## 🛠️ Technical Stack

| Layer | Technology |
| :--- | :--- |
| **Backend** | Node.js, Fastify 5, TypeScript, Zod (RESTful API) |
| **Database** | PostgreSQL (Neon) with Prisma ORM |
| **Mobile App** | React Native & Expo (`mobile-app/`) |
| **AI/ML** | Custom scoring algorithms (cosine similarity, RIASEC) & data analysis scripts |

---

## 🚀 Getting Started

> [!NOTE]  
> This project is currently in the **active development phase**.

**Prerequisites:** Node.js 18+ and a PostgreSQL database (Neon recommended).

```bash
git clone https://github.com/begumaLakus/OwnWay.git
cd OwnWay

# Backend
npm install
cp .env.example .env     # fill in DATABASE_URL and JWT_SECRET
npx prisma generate
npm run dev              # http://localhost:3000

# Mobile app
cd mobile-app
npm install
cp .env.example .env     # EXPO_PUBLIC_API_URL=http://<your-ip>:3000/api
npx expo start
```

For environment variables, the API reference and security notes see [docs/GELISTIRICI-REHBERI.md](docs/GELISTIRICI-REHBERI.md) (Turkish).

## 👥 Contributors

| Name | Role |
| :--- | :--- |
| **Şeyma Hilal Yeşildal** | Frontend Developer & UI/UX Designer |
| **Begüm Alakuş** | Backend Developer & System Architect |
| **Melike Arslan** | Backend Developer & Data Analyst |
| **Nisa Çibik** | Database Architect & Data Analyst |

<p align="center">
  Developed with ❤️ for a better academic future.
</p>

