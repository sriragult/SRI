
import { EmailData, PredictionResult } from '../types';

export class NaiveBayesClassifier {
  private spamWords: Map<string, number> = new Map();
  private notSpamWords: Map<string, number> = new Map();
  private spamTotalWords = 0;
  private notSpamTotalWords = 0;
  private spamCount = 0;
  private notSpamCount = 0;
  private vocabulary: Set<string> = new Set();

  constructor(trainingData: EmailData[]) {
    this.train(trainingData);
  }

  private tokenize(text: string): string[] {
    // Keep $ and ! as they are high-value spam features
    return text
      .toLowerCase()
      .replace(/[^a-z0-9$! ]/g, '')
      .split(/\s+/)
      .filter(word => word.length >= 2 || word === '$' || word === '!');
  }

  train(data: EmailData[]) {
    data.forEach(item => {
      const words = this.tokenize(item.text);
      if (item.label === 'spam') {
        this.spamCount++;
        words.forEach(word => {
          this.spamWords.set(word, (this.spamWords.get(word) || 0) + 1);
          this.spamTotalWords++;
          this.vocabulary.add(word);
        });
      } else {
        this.notSpamCount++;
        words.forEach(word => {
          this.notSpamWords.set(word, (this.notSpamWords.get(word) || 0) + 1);
          this.notSpamTotalWords++;
          this.vocabulary.add(word);
        });
      }
    });
  }

  predict(text: string): PredictionResult {
    const words = this.tokenize(text);
    const totalDocs = this.spamCount + this.notSpamCount || 1;
    
    let spamLogProb = Math.log(this.spamCount / totalDocs);
    let notSpamLogProb = Math.log(this.notSpamCount / totalDocs);

    const vocabSize = this.vocabulary.size || 1;

    const wordDetails = words.map(word => {
      const sCount = this.spamWords.get(word) || 0;
      const nsCount = this.notSpamWords.get(word) || 0;
      
      // Smoothing
      const pWordSpam = (sCount + 1) / (this.spamTotalWords + vocabSize);
      const pWordNotSpam = (nsCount + 1) / (this.notSpamTotalWords + vocabSize);
      
      spamLogProb += Math.log(pWordSpam);
      notSpamLogProb += Math.log(pWordNotSpam);

      return {
        word,
        spamProb: pWordSpam,
        notSpamProb: pWordNotSpam,
        count: sCount + nsCount
      };
    });

    const maxLog = Math.max(spamLogProb, notSpamLogProb);
    const probSpam = Math.exp(spamLogProb - maxLog) / (Math.exp(spamLogProb - maxLog) + Math.exp(notSpamLogProb - maxLog));

    return {
      label: probSpam > 0.5 ? 'spam' : 'not spam',
      score: probSpam,
      wordProbs: wordDetails.sort((a, b) => b.count - a.count).slice(0, 12)
    };
  }
}
