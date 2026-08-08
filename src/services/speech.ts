import { Language } from '../types';

export interface SpeechRecognitionResultHandler {
  onTranscript: (text: string, isFinal: boolean) => void;
  onError: (error: string) => void;
  onEnd: () => void;
}

export class SpeechService {
  private recognition: any = null;
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private isRecording: boolean = false;

  constructor() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
    }
  }

  public isSupported(): boolean {
    return !!this.recognition;
  }

  public startListening(
    lang: Language,
    handlers: SpeechRecognitionResultHandler
  ): Promise<void> {
    return new Promise(async (resolve, reject) => {
      if (!this.recognition) {
        handlers.onError('Speech Recognition API not supported in this browser.');
        return reject('Not supported');
      }

      const langMap: Record<Language, string> = {
        en: 'en-IN',
        hi: 'hi-IN',
        mr: 'mr-IN'
      };

      this.recognition.lang = langMap[lang] || 'en-IN';
      this.audioChunks = [];

      try {
        // Start raw audio recording backup via MediaRecorder
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          this.mediaRecorder = new MediaRecorder(stream);
          this.mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              this.audioChunks.push(event.data);
            }
          };
          this.mediaRecorder.start();
        }
      } catch (err) {
        console.warn('MediaRecorder microphone stream warning:', err);
      }

      this.recognition.onresult = (event: any) => {
        let currentTranscript = '';
        let isFinal = false;

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPiece = event.results[i][0].transcript;
          currentTranscript += transcriptPiece;
          if (event.results[i].isFinal) {
            isFinal = true;
          }
        }
        handlers.onTranscript(currentTranscript, isFinal);
      };

      this.recognition.onerror = (event: any) => {
        handlers.onError(event.error || 'Speech recognition error');
      };

      this.recognition.onend = () => {
        this.isRecording = false;
        handlers.onEnd();
      };

      try {
        this.recognition.start();
        this.isRecording = true;
        resolve();
      } catch (e) {
        reject(e);
      }
    });
  }

  public stopListening(): Promise<Blob | null> {
    return new Promise((resolve) => {
      if (this.recognition && this.isRecording) {
        this.recognition.stop();
        this.isRecording = false;
      }

      if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
        this.mediaRecorder.onstop = () => {
          const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
          resolve(audioBlob);
        };
        this.mediaRecorder.stop();
      } else {
        resolve(null);
      }
    });
  }
}

export const speechService = new SpeechService();
