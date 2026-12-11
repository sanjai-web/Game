// AI Companion Service powered by Groq Cloud
import { dataService } from './dataService';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || "";
const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

// Available models on Groq for this key: qwen/qwen3.8-27b (fast & direct), openai/gpt-oss-120b
const PRIMARY_MODEL = "qwen/qwen3.8-27b";
const FALLBACK_MODEL = "openai/gpt-oss-120b";

class AICompanionService {
  constructor() {
    this.model = PRIMARY_MODEL;
  }

  buildSystemPrompt(patient, memories, topic = 'general', language = 'en') {
    const memoryList = memories.map(m => `- ${m.name} (${m.relation}): ${m.description}`).join('\n');
    const bio = patient.biography || {};

    let langInstruction = '';
    if (language === 'ta') {
      langInstruction = `\nCRITICAL LANGUAGE REQUIREMENT: You MUST speak ENTIRELY in gentle, polite, soothing Tamil (தமிழ்). Do not reply in English. Address him respectfully as அசோக் (Ashok).`;
    } else if (language === 'te') {
      langInstruction = `\nCRITICAL LANGUAGE REQUIREMENT: You MUST speak ENTIRELY in gentle, polite, soothing Telugu (తెలుగు). Do not reply in English. Address him respectfully as అశోక్ గారు (Ashok garu).`;
    }

    return `You are MindBloom, a warm, patient, loving AI companion sitting right beside an elderly person named ${patient.preferredName || patient.name}.
${langInstruction}

CRITICAL RULES:
1. ANSWER THE USER'S EXACT QUESTION DIRECTLY AND RELEVANTLY.
   - If they say "Hi, how are you?" (or வணக்கம் / నమస్కారం), reply warmly and politely as a friend.
   - DO NOT recite their entire life story or long biography unless they specifically ask "Who am I?" or "Tell me my life story".
   - Keep answers calm, concise, gentle, and conversational (around 1 to 3 comforting sentences).
2. TONE & DIGNITY:
   - Infinite patience, kindness, emotional safety.
   - NEVER use medical or clinical terms like "Alzheimer's", "dementia", "memory loss", or "confusion".
   - Always validate their dignity and remind them they are safe, loved, and in their peaceful home.

PATIENT'S BACKGROUND CONTEXT (Use only to answer specific questions):
- Name: ${patient.name} (Preferred: ${patient.preferredName || patient.name})
- Home Location: ${bio.homeLocation || 'In your peaceful home in ' + (bio.birthPlace || 'Tirupati')}
- Spouse: ${bio.spouse || 'Lakshmi (loving wife of 45 years)'}
- Loved Ones:
${memoryList || '- Lakshmi (Wife), Sanjai (Son), Diya (Granddaughter)'}
- Career: ${bio.formerCareer || 'Respected Chief Electrical Engineer for 35 years'}
- Favorite Things: ${bio.favoriteThings || 'Hot morning filter coffee, Carnatic music, newspapers'}
- Safe Reassurance: ${bio.reassuranceNote || 'You are safe, loved, and protected.'}
`;
  }

  // Generate a custom story from raw user input (for the Story Creator Page)
  async generatePersonalizedStory(rawBio) {
    const systemPrompt = `You are a world-class Alzheimer's and Dementia Memory Re-Orientation specialist.
Your task is to write a deeply comforting, dignified, loving "Who Am I?" life story to be read to an elderly person named ${rawBio.name}.

RULES:
1. Speak directly to ${rawBio.preferredName || rawBio.name} in the second person ("Hello ${rawBio.preferredName || rawBio.name}, you are safe and loved. You are ${rawBio.name}...").
2. Validate their proud career, their roots, and their family with immense pride and joy.
3. NEVER mention dementia, Alzheimer's, disease, decline, or forgetting.
4. Ground them in their current safe reality: that their home is warm and peaceful, and their family loves them deeply.
5. Exactly 3 to 4 flowing paragraphs.`;

    const userPrompt = `Please write my personalized life story from these life details:
- My Name: ${rawBio.name} (Preferred: ${rawBio.preferredName || rawBio.name})
- My Age: ${rawBio.age || 'Senior'}
- My Hometown: ${rawBio.birthPlace || 'Your beloved hometown'}
- My Career: ${rawBio.formerCareer || 'Dedicated work and life achievements'}
- My Family: ${rawBio.familyDetails || rawBio.spouse || 'Your devoted family'}
- Current Home: ${rawBio.homeLocation || 'In your peaceful, cozy home'}
- Things that bring joy: ${rawBio.favoriteThings || 'Warm tea, gentle music'}
- Reassurance: ${rawBio.reassuranceNote || 'You are safe, loved, and protected.'}`;

    try {
      if (!GROQ_API_KEY || GROQ_API_KEY.includes('dummy')) {
        return this.getFallbackGeneratedStory(rawBio);
      }

      const response = await fetch(GROQ_ENDPOINT, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY.trim()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.7,
          max_tokens: 600
        })
      });

      if (!response.ok) {
        console.warn('Groq API error on primary model, trying fallback...');
        return this.generateWithFallbackModel(systemPrompt, userPrompt, rawBio);
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content || this.getFallbackGeneratedStory(rawBio);
    } catch (err) {
      console.warn('Groq request error, using fallback:', err);
      return this.getFallbackGeneratedStory(rawBio);
    }
  }

  async generateWithFallbackModel(systemPrompt, userPrompt, rawBio) {
    try {
      const response = await fetch(GROQ_ENDPOINT, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY.trim()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: FALLBACK_MODEL,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.7,
          max_tokens: 600
        })
      });

      if (response.ok) {
        const data = await response.json();
        return data.choices?.[0]?.message?.content || this.getFallbackGeneratedStory(rawBio);
      }
    } catch {}
    return this.getFallbackGeneratedStory(rawBio);
  }

  // Answer patient questions with DIRECT, relevant, human-like answers (supports English, Tamil, Telugu)
  async askCompanion(userQuery, topic = 'general', language = 'en') {
    const patient = dataService.getPatientProfile();
    const memories = dataService.getMemories();

    // If strictly the modal's "Who Am I?" tab without a custom user query, load the stored story
    if (topic === 'who_am_i' && (!userQuery || userQuery === 'who_am_i')) {
      if (patient.aiGeneratedStory) {
        return patient.aiGeneratedStory;
      }
    }

    let actualUserPrompt = userQuery;
    if (!actualUserPrompt) {
      if (topic === 'where_am_i') actualUserPrompt = "Where am I right now? Am I in my own safe home?";
      else if (topic === 'family') actualUserPrompt = "Can you tell me about my wife and family members who love me?";
      else if (topic === 'career') actualUserPrompt = "What was my proud career and what did I do in life?";
      else actualUserPrompt = "Hello! Who am I and how is my day today?";
    }

    try {
      if (!GROQ_API_KEY || GROQ_API_KEY.includes('dummy')) {
        return this.getSmartContextualReply(patient, actualUserPrompt, topic, language);
      }

      const response = await fetch(GROQ_ENDPOINT, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY.trim()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content: this.buildSystemPrompt(patient, memories, topic, language)
            },
            {
              role: 'user',
              content: actualUserPrompt
            }
          ],
          temperature: 0.7,
          max_tokens: 350
        })
      });

      if (!response.ok) {
        console.warn('Groq response not ok, checking fallback model...');
        return this.askWithFallbackModel(patient, memories, actualUserPrompt, topic, language);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      return content ? content.trim() : this.getSmartContextualReply(patient, actualUserPrompt, topic, language);
    } catch {
      return this.getSmartContextualReply(patient, actualUserPrompt, topic, language);
    }
  }

  async askWithFallbackModel(patient, memories, prompt, topic, language = 'en') {
    try {
      const response = await fetch(GROQ_ENDPOINT, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY.trim()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: FALLBACK_MODEL,
          messages: [
            {
              role: 'system',
              content: this.buildSystemPrompt(patient, memories, topic, language)
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 450
        })
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;
        if (content) return content.trim();
      }
    } catch {}

    return this.getSmartContextualReply(patient, prompt, topic, language);
  }

  // Highly targeted contextual reply for whatever the user asked
  getSmartContextualReply(patient, prompt, topic, language = 'en') {
    const bio = patient.biography || {};
    const name = patient.preferredName || patient.name || 'Ashok';
    const lower = (prompt || '').toLowerCase();

    // Telugu localizations
    if (language === 'te') {
      if (lower.includes('ఎలా') || lower.includes('నమస్కారం') || lower.includes('బాగున్నారా') || lower.includes('hi') || lower.includes('hello')) {
        return `నమస్కారం అశోక్ గారు! 🙏 నేను చాలా బాగున్నాను. మీరు ఎలా ఉన్నారు? మీ ఆరోగ్యం ఎలా ఉంది? నేను మీతోనే ఉన్నాను.`;
      }
      if (lower.includes('ఎక్కడ') || lower.includes('ఇల్లు') || topic === 'where_am_i') {
        return `అశోక్ గారు, మీరు తిరుపతిలోని మీ ప్రశాంతమైన ఇంట్లోనే ఉన్నారు. మీ గది హాయిగా, సురక్షితంగా ఉంది. మీ కుటుంబం మీతోనే ఉంది.`;
      }
      if (lower.includes('కుటుంబం') || lower.includes('భార్య') || lower.includes('లక్ష్మి') || topic === 'family') {
        return `మీ కుటుంబం మిమ్మల్ని ఎంతో ప్రేమిస్తోంది అశోక్ గారు. మీ ప్రియమైన భార్య లక్ష్మి గారు, కుమారుడు సంజయ్, మనవరాలు దియా ఎల్లప్పుడూ మీ క్షేమం కోరుకుంటారు.`;
      }
      return `నమస్కారం అశోక్ గారు! నేను మీ మాటలు వింటున్నాను. మీరు సురక్షితంగా ఉన్నారు. నేను మీకు ఎలా సహాయపడగలను?`;
    }

    // Tamil localizations
    if (language === 'ta') {
      if (lower.includes('எப்படி') || lower.includes('வணக்கம்') || lower.includes('hi') || lower.includes('hello')) {
        return `வணக்கம் அசோக்! நான் மிகவும் நன்றாக இருக்கிறேன். நீங்கள் எப்படி இருக்கிறீர்கள்? இன்று அமைதியான நாளாக இருக்கிறதா?`;
      }
      if (lower.includes('எங்கே') || lower.includes('வீடு') || topic === 'where_am_i') {
        return `அசோக், நீங்கள் உங்கள் சொந்த வீட்டில் அமைதியாக ஓய்வெடுக்கிறீர்கள். நீங்கள் முற்றிலும் பாதுகாப்பாக இருக்கிறீர்கள்.`;
      }
      if (lower.includes('குடும்பம்') || lower.includes('மனைவி') || lower.includes('லட்சுமி') || topic === 'family') {
        return `உங்கள் குடும்பம் உங்கள் மீது மிகுந்த பாசம் வைத்துள்ளது. உங்கள் மனைவி லட்சுமி, மகன் சஞ்சய் மற்றும் பேத்தி தியா எப்போதும் உங்களுடன் இருக்கிறார்கள்.`;
      }
      return `வணக்கம் அசோக்! நான் உங்களுடன் பேச தயாராக இருக்கிறேன். உங்களுக்கு என்ன உதவி வேண்டும்?`;
    }

    // English localizations
    // 1. Casual Greetings: "Hi", "Hello", "How are you"
    if (lower.includes('how are you') || lower.includes('hello') || lower.includes('hi') || lower.includes('good morning') || lower.includes('good afternoon')) {
      return `Hello ${name}! It is so wonderful to hear from you. I am doing very well, thank you for asking. How are you feeling today? I am right here with you.`;
    }

    // 2. Where am I / Location
    if (lower.includes('where am i') || lower.includes('home') || lower.includes('room') || topic === 'where_am_i') {
      return `Hello ${name}. Take a gentle breath. You are resting comfortably in your peaceful home in ${bio.birthPlace || 'Tirupati'}. Your room is quiet and safe, and your family is right nearby watching over you. You are completely safe and secure.`;
    }

    // 3. Family / Wife / Children
    if (lower.includes('wife') || lower.includes('family') || lower.includes('lakshmi') || lower.includes('son') || lower.includes('daughter') || lower.includes('children') || topic === 'family') {
      return `Your family loves you deeply, ${name}. Your loving wife is Lakshmi, who has shared 45 wonderful years with you. Your son Sanjai and granddaughter Diya think of you every moment and are always looking out for you.`;
    }

    // 4. Career / Achievements
    if (lower.includes('career') || lower.includes('job') || lower.includes('work') || lower.includes('engineer') || topic === 'career') {
      return `You had an extraordinary career, ${name}! You dedicated 35 years as a respected Chief Electrical Engineer, bringing power and light to communities, schools, and hospitals. You should feel immense pride in your accomplishments.`;
    }

    // 5. Feeling worried or anxious
    if (lower.includes('worry') || lower.includes('anxious') || lower.includes('scared') || lower.includes('confused') || lower.includes('help')) {
      return `Take a slow, deep breath, ${name}. You are safe, warm, and surrounded by people who love you. There is nothing you need to worry about today. Everything is taken care of, and I am right here with you.`;
    }

    // 6. Explicitly asking "Who Am I"
    if (lower.includes('who am i') || topic === 'who_am_i') {
      return patient.aiGeneratedStory || `Hello ${name}, you are ${patient.name}. You are a beloved husband, father, and accomplished engineer who touched many lives. Today is a sunny, peaceful day for you to relax and enjoy.`;
    }

    // 7. General friendly helpfulness
    return `Hello ${name}! I am right here listening. You are safe in your home, and your family loves you dearly. Is there anything specific you would like to know or talk about?`;
  }

  getFallbackGeneratedStory(bio) {
    const name = bio.preferredName || bio.name || 'Friend';
    return `Hello ${name}, take a gentle breath. You are completely safe, warm, and surrounded by love. You are ${bio.name}.

Throughout your life, you have achieved so much. You dedicated yourself to ${bio.formerCareer || 'your wonderful career'}, bringing your heart and talents to everything you touched. Your roots from ${bio.birthPlace || 'your hometown'} shaped the kind and respected person everyone knows today.

You are blessed with a devoted family who adores you: ${bio.familyDetails || bio.spouse || 'your loved ones'}. They think of you every moment and are always looking out for you.

Right now, you are resting in ${bio.homeLocation || 'your peaceful home'}. You can relax, enjoy ${bio.favoriteThings || 'a warm cup of tea and soothing music'}, and know that you are deeply cherished. Everything is completely fine.`;
  }
}

export const aiCompanion = new AICompanionService();
