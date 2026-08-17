// Multilingual Audio Speech Engine for AgroLens
// Supports speech synthesis in English, Hindi, Marathi, Telugu, and Kannada

export interface SpeechOptions {
  language?: string;
  rate?: number; // 0.8 to 1.2
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
}

class SpeechEngine {
  private synth: SpeechSynthesis | null = null;
  private isSpeaking = false;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    }
  }

  public isSupported(): boolean {
    return !!this.synth;
  }

  public speak(text: string, options: SpeechOptions = {}) {
    if (!this.synth) {
      console.warn('Speech synthesis is not supported in this environment');
      options.onError?.('Speech not supported');
      return;
    }

    // Stop any ongoing speech
    this.stop();

    // Clean markdown/html tags for clean voice readout
    const cleanText = text
      .replace(/[*_#`~>\[\]]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\n+/g, '. ')
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    this.currentUtterance = utterance;

    // Map language code
    const langMap: Record<string, string> = {
      en: 'en-IN',
      hi: 'hi-IN',
      mr: 'mr-IN',
      te: 'te-IN',
      kn: 'kn-IN'
    };

    utterance.lang = langMap[options.language || 'en'] || 'en-IN';
    utterance.rate = options.rate || 0.95;
    utterance.pitch = options.pitch || 1.0;

    // Try to pick an appropriate voice if available
    const voices = this.synth.getVoices();
    const matchingVoice = voices.find(v => v.lang.toLowerCase().includes((options.language || 'en').toLowerCase()));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.onstart = () => {
      this.isSpeaking = true;
      options.onStart?.();
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      this.currentUtterance = null;
      options.onEnd?.();
    };

    utterance.onerror = (e) => {
      this.isSpeaking = false;
      this.currentUtterance = null;
      options.onError?.(e);
    };

    try {
      this.synth.speak(utterance);
    } catch (err) {
      console.error('Error in speech speak:', err);
      options.onError?.(err);
    }
  }

  public stop() {
    if (this.synth) {
      this.synth.cancel();
      this.isSpeaking = false;
      this.currentUtterance = null;
    }
  }

  public getSpeakingState(): boolean {
    return this.isSpeaking;
  }
}

export const speechEngine = new SpeechEngine();
