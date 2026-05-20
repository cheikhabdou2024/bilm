# BIM AI Assistant: MVP Strategy & Technical Architecture

## 1. Executive Summary
The proposed MVP for the BIM AI Assistant is a high-ambition but technically grounded "moonshot." Is it feasible to replace Revit in 7 months? For the targeted segment of West African residential construction (R+1/R+2 villas), **yes**. By leveraging OpenBIM kernels (IfcOpenShell/OpenCascade) rather than rebuilding a CAD engine from scratch, the engineering effort shifts from "computational geometry" to "AI translation and reasoning." The "No-Click" UX is the platform's primary differentiator, making BIM accessible to the "auto-constructeur" market that is currently underserved by expensive, complex legacy software. The greatest technical risk lies in the precision of the Natural Language-to-Parametric translation, but this is mitigated by a robust synthetic data strategy and a "visible reasoning" UI. This platform has the potential to leapfrog traditional BIM in emerging markets, much like mobile money leapfrogged traditional banking.

## 2. Refined Product Specification

### 2.1 Mission & Value Proposition
To democratize professional-grade architecture by replacing complex CAD/BIM interfaces with a conversational AI "Architect Partner" that translates intent into compliant, buildable reality.

### 2.2 Target Persona: The Senegalese "Auto-Constructeur"
*   **Demographics:** Middle-class professionals, 35–55, living in Dakar or the diaspora (Dakar-Europe/USA corridor).
*   **Pain Points:** High cost of architects, lack of trust in informal contractors ("tâcherons"), difficulty visualizing technical plans, fear of building code violations (DSCOS/Mairie issues).
*   **Job-to-be-Done:** "Help me design a safe, beautiful 4-bedroom R+1 villa on my 150m² lot in Diamniadio that stays within my 35 million FCFA budget and gets approved by the Mairie."

### 2.3 Core MVP Features (The "North Star")
1.  **Conversational Design Engine:** Multimodal chat (text/voice/image) that generates and modifies parametric BIM models.
2.  **Professional 2D Documentation:** Automated generation of site plans, floor plans, sections, and elevations as vector PDFs/DWGs.
3.  **Real-Time 3D Explorer:** A mobile-optimized WebGL viewer for interactive walkthroughs.
4.  **Photorealistic Snapshots:** High-fidelity cloud-rendered images for final design approval.
5.  **Senegalese Building Code Guardrails:** Real-time flagging of violations against the *Code de l'Urbanisme* (setbacks, height limits, density).
6.  **"No-Click" Versioning:** Voice-driven Git-like history ("Go back to the version with the smaller terrace").

### 2.4 Scope: IN vs. OUT
| Feature Category | IN (MVP Sept 2026) | OUT (Phase 2/3) | Rationale |
| :--- | :--- | :--- | :--- |
| **Geometry** | Residential (Villas R+0 to R+2) | Commercial, High-rise, Industrial | Focus on the largest "auto-constructeur" segment first. |
| **BIM Depth** | Architectural (LOD 200/300) | MEP & Structural Engineering (LOD 400+) | Structural/MEP require high-stakes liability and engineering sign-off. |
| **4D/5D** | Static Quantity Take-off (QTO) | 4D Construction Sequencing / 5D Budgeting | 4D adds supply chain complexity; QTO provides immediate value. |
| **Collaboration** | Read-only Sharing (WhatsApp) | Multi-user Real-time Co-editing | Collaboration triples backend complexity for marginal MVP gain. |
| **Language** | French (Primary), Wolof Voice (Beta) | Full Multilingual (Bambara, Arabic, etc.) | French is the legal standard for construction in the target market. |
| **Kernel** | OpenBIM (IfcOpenShell/OpenCascade) | Proprietary CAD Kernel | Time-to-market and reliability. |

### 2.5 User Flow: "Zero to Permit"
1.  **Onboarding:** User uploads land title/dimensions and describes their vision ("Une villa moderne R+1 avec 4 chambres").
2.  **Exploration:** AI proposes a base model. User refines via chat ("Agrandis le salon", "Ajoute un balcon au sud").
3.  **Visualization:** User triggers "Render" for a photorealistic snapshot to share with family via WhatsApp.
4.  **Validation:** AI runs compliance check against Senegal's codes.
5.  **Export:** User pays via Wave/Orange Money to download the "Mairie-ready" PDF plan set.

## 3. Technical Architecture

### 3.1 Recommended Stack
| Layer | Technology | Justification |
| :--- | :--- | :--- |
| **Frontend** | React 18 + TypeScript + Next.js (App Router) | SEO, performance, and best-in-class developer ecosystem. |
| **3D Rendering** | Three.js + React Three Fiber (R3F) | Industry standard for WebGL; large community for custom shader work. |
| **Backend** | NestJS (Node.js) | Structured, scalable, and excellent for WebSocket-based real-time updates. |
| **AI Orchestration** | Python (FastAPI) | Necessary for ML library compatibility (PyTorch, IfcOpenShell). |
| **Geometry Kernel** | IfcOpenShell + OpenCascade | Open-source foundation for BIM; supports IFC4. |
| **Database** | PostgreSQL + Prisma | Robust relational data for project management. |
| **Cache/PubSub** | Redis | sub-second latency for streaming AI thoughts to UI. |
| **Payments** | PayDunya / CinetPay API | Native support for Wave, Orange Money, and cards in West Africa. |

### 3.2 System Architecture (Mermaid)
```mermaid
graph TD
    A[Client: PWA/React] <-->|WebSockets/Socket.io| B[Backend: NestJS Gateway]
    B <--> C[PostgreSQL / Redis]
    B <-->|gRPC/REST| D[AI Orchestrator: FastAPI]

    subgraph "AI & Geometry Pipeline"
    D <--> E[LLM: Claude-3.5-Sonnet]
    D <--> F[Geometry Engine: IfcOpenShell]
    F --> G[Parametric IFC Model]
    G --> H[2D Vector Extraction: ezdxf/Cairo]
    G --> I[3D Mesh Export: GLB]
    end

    subgraph "High-Fidelity Rendering"
    D --> J[Stable Diffusion / Blender Cycles]
    J --> K[S3 Storage / CDN]
    end

    I --> A
    H --> A
    K --> A
```

### 3.3 The "No-Click" Loop
1.  **Ingestion:** User prompt (Voice/Text) → NestJS → FastAPI.
2.  **Reasoning:** Claude-3.5 interprets intent and generates a **Parametric DSL script** (Python-based).
3.  **Execution:** IfcOpenShell executes the script, updating the central IFC model.
4.  **Extraction:** FastAPI extracts a lightweight GLB for the 3D viewer and SVG for the 2D preview.
5.  **Sync:** NestJS streams the GLB/SVG back to the client via WebSockets.
6.  **Update:** Three.js updates the viewer in-place (sub-3 seconds total loop).

## 4. AI/ML Architecture: The Revit-Replacement Pipeline

### 4.1 Model Selection Strategy
*   **Reasoning & DSL Generation:** **Claude 3.5 Sonnet**. (Best-in-class for generating structured code/DSL and following complex parametric constraints).
*   **Vision (Image/Sketch to BIM):** **Gemini 1.5 Pro**. (Strong spatial reasoning for interpreting site photos or napkin sketches).
*   **Photorealistic Rendering:** **Stable Diffusion XL (SDXL)** with ControlNet (using the GLB depth/canny map as input) to ensure the render perfectly matches the geometry.
*   **Speech-to-Text:** **Whisper V3** (Self-hosted or via API) for high-accuracy voice commands.

### 4.2 The Knowledge Ingestion Moat (Synthetic Data)
We will not scrape Revit. Instead, we build a **Synthetic BIM Factory**:
1.  **Generator:** A Python script that randomly (but logically) generates 100,000 valid IFC models of villas (using IfcOpenShell).
2.  **Labeler:** Use an LLM to generate 10–20 varied natural language descriptions for each model (e.g., "A modern 3-bedroom house with a large balcony" vs "Villa moderne avec trois chambres et terrasse").
3.  **Training:** Fine-tune a smaller model (or optimize RAG prompts for Claude) on these **Description ↔ Parametric Script** pairs. This ensures the AI knows exactly how to translate words into valid geometry operations.

### 4.3 RAG Architecture (Jurisdictional Intelligence)
*   **Vector DB:** Qdrant or Weaviate.
*   **Content:**
    *   *Code de l'Urbanisme du Sénégal* (parsed into structured rules).
    *   Pattern Library: Standardized Senegalese architectural details (balustrades, roof tiles, window types).
    *   IFC Schema Documentation: To help the LLM stay within valid IFC4 entity definitions.

### 4.4 From Prompt to IFC: The Execution Pipeline
1.  **Decomposition:** AI breaks "Move the kitchen next to the dining room" into:
    *   `FIND(Room, name="Kitchen")`
    *   `GET_COORDINATES(Room, name="Dining Room")`
    *   `MOVE_TO(Kitchen, Dining_Room.East_Wall + Offset)`
2.  **Conflict Resolution:** AI checks if the move violates any constraints (e.g., overlapping a bathroom).
3.  **Final Script:** AI generates the Python code to update the `.ifc` file.

## 5. Building Code Compliance Engine

The engine uses a **Hybrid Symbolic-Neural approach** to ensure accuracy.

### 5.1 Three-Region Rule System
| Jurisdiction | Implementation Strategy | Key MVP Rules |
| :--- | :--- | :--- |
| **Senegal (Priority)** | Hardcoded logic + LLM RAG | Setbacks (3m from neighbors), Max height (R+1/R+2), Ventilation requirements. |
| **Europe (Phase 2)** | Eurocode Rule Library | Fire safety distances, Thermal insulation (RE2020 basic). |
| **USA (Phase 2)** | IBC/IRC Rule Library | Staircase dimensions, ADA accessibility (basic). |

### 5.2 Real-Time Monitoring
1.  **Passive Check:** As the AI generates geometry, it queries the **Symbolic Rule Engine** (written in Python).
2.  **LLM Verification:** If a rule is ambiguous (e.g., "aesthetic harmony" in Dakar Plateau), the LLM performs a reasoning check against the code text.
3.  **UI Feedback:** Violations appear as red highlights in the 3D viewer and as a "Correction" in the chat thread.
    *   *AI:* "J'ai ajouté le balcon, mais notez qu'il dépasse la limite de retrait de 3m imposée par le Code de l'Urbanisme. Voulez-vous que je le réduise ?"

## 6. Risk Register

| Risk | Impact | Probability | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **NL-to-Parametric Inaccuracy** | High | High | Synthetic data factory (100k+ pairs) + "Visible Reasoning" in chat. |
| **BIM Liability** | High | Med | Clear legal disclaimers; "Architect-in-the-Loop" partner path. |
| **Connectivity in Africa** | Med | High | Client-side WebGL rendering; offline-first design; low-bandwidth deltas. |
| **User Frustration (Ambiguity)** | High | Med | Intelligent defaults based on regional patterns; multimodal inputs. |
| **Scalability (Compute Cost)** | Med | Med | Queue heavy renders; use optimized SLM (Small Language Models) for simple edits. |
| **Copyright (Training Data)** | Med | Low | Avoid Revit docs; focus on OpenBIM (IFC) and synthetic data. |
| **Mobile Money Integration** | Low | Low | Use established aggregators like PayDunya or CinetPay. |
| **Regulatory Changes** | Low | Med | Decouple rule engine from core geometry logic for easy updates. |
| **Competitor AI (Autodesk)** | High | Med | Focus on "No-Click" niche for non-pros; speed of execution in African markets. |
| **Wolof NLU Accuracy** | Low | High | Use Whisper V3 + translation; prioritize French for technical output. |

## 7. Phased Roadmap (Target Launch: Sept 2026)

### 7.1 Immediate Milestones (Months 1–3)
*   **Month 1 (Foundation):**
    *   W1: Core backend (NestJS/FastAPI) setup & CI/CD.
    *   W2: IfcOpenShell integration; "Hello Building" (NL → simple IFC wall).
    *   W3: 3D Viewer prototype (R3F) with GLB streaming.
    *   W4: Synthetic Data Factory v1: Generating simple 1-room layouts.
*   **Month 2 (Intelligence):**
    *   W5-W6: Claude-3.5 Prompt Engineering for complex villa layouts (multi-room).
    *   W7: Multi-turn refinement engine (Undo/Redo via DSL).
    *   W8: Vision module: Interpreting site photos/sketches.
*   **Month 3 (Refinement):**
    *   W9: 2D drawing extraction engine (ezdxf/Cairo).
    *   W10: Initial Building Code Engine (Senegal setbacks/height).
    *   W11: Mobile optimization & PWA packaging.
    *   W12: Internal Alpha Release (10 test users).

### 7.2 Scaling to Launch (Months 4–7)
*   **Month 4:** Cloud rendering pipeline (SDXL/ControlNet).
*   **Month 5:** Mobile Money integration (PayDunya/Wave).
*   **Month 6:** Beta program in Dakar (100 "auto-constructeurs").
*   **Month 7:** Final security/compliance audit & Sept 2026 Launch.

## 8. Open Questions for Final Decision

1.  **Storage Costs:** Given the high frequency of updates in a conversational design loop, how aggressively should we purge intermediate IFC versions/GLB files?
2.  **Architectural Style Guardrails:** Should the AI strictly enforce "buildable" local styles (e.g., concrete block construction common in Dakar) or allow users to design "impossible" wood/glass structures that are harder to build locally?
3.  **Local Data Center vs. Cloud:** Should we use AWS/GCP (higher latency to Dakar) or a regional provider in West Africa for lower latency, given the interactive nature of the viewer?
4.  **Free Tier Limits:** How many "AI thoughts" or design iterations do we allow per day on the free tier to prevent bot abuse and manage costs?
