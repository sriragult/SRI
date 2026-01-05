
import { EmailData } from '../types';

export const TRAINING_DATA: EmailData[] = [
  // SPAM SAMPLES
  { text: "WINNER! You have won a $1000 cash prize. Click now to claim your reward!", label: "spam" },
  { text: "Hot singles in your area want to meet you. Join for free today!", label: "spam" },
  { text: "Your bank account has been locked. Verify your identity at this link immediately.", label: "spam" },
  { text: "Get rich quick! Earn $5000 a day working from home. No skills needed.", label: "spam" },
  { text: "Cheap pharmacy online. Buy Viagra and Cialis with no prescription.", label: "spam" },
  { text: "URGENT: Your package delivery failed. Pay the small fee to reschedule.", label: "spam" },
  { text: "Congratulations! Your email was selected for our monthly lottery.", label: "spam" },
  { text: "Invest in Bitcoin now and triple your money in 24 hours!", label: "spam" },
  { text: "Act now! Limited time offer on all luxury watches. 90% discount.", label: "spam" },
  { text: "Claim your free gift card now by completing this short survey.", label: "spam" },
  { text: "Your iCloud storage is full. Buy more space now or lose your photos.", label: "spam" },
  { text: "You have a new message from a secret admirer. Unlock to view.", label: "spam" },
  { text: "Refinance your mortgage for 0% interest. Qualified applicants only.", label: "spam" },
  { text: "Warning: Virus detected on your computer. Download our cleaner now.", label: "spam" },
  { text: "Final Notice: Your subscription will expire in 2 hours. Renew now.", label: "spam" },
  
  // NOT SPAM SAMPLES
  { text: "Hi, are you free for a quick call tomorrow morning to discuss the project?", label: "not spam" },
  { text: "Thanks for the meeting today. I've attached the minutes for your review.", label: "not spam" },
  { text: "Hey! Just checking in to see how you're doing. Let's catch up soon.", label: "not spam" },
  { text: "The team lunch has been moved to Friday at the Italian place down the street.", label: "not spam" },
  { text: "Can you please review the latest draft of the proposal by end of day?", label: "not spam" },
  { text: "I'll be home around 6 PM. Do you want me to pick up anything for dinner?", label: "not spam" },
  { text: "Happy Birthday! Hope you have a wonderful day and a great year ahead.", label: "not spam" },
  { text: "Attached is the invoice for last month's services. Please let me know if you have questions.", label: "not spam" },
  { text: "Welcome to the team! We're excited to have you on board. Here's your login info.", label: "not spam" },
  { text: "Your flight check-in is now open. Here is your boarding pass and itinerary.", label: "not spam" },
  { text: "Reminder: You have a dentist appointment tomorrow at 10 AM.", label: "not spam" },
  { text: "I'm running 5 minutes late for our meeting. Sorry about that!", label: "not spam" },
  { text: "The kids had a great time at the park today. Thanks for inviting us.", label: "not spam" },
  { text: "Can you send me the link to that article we were talking about earlier?", label: "not spam" },
  { text: "Don't forget to submit your hours for the week before you leave today.", label: "not spam" }
];

export const KAGGLE_SAMPLES = [
  "I've been searching for the right words to thank you for this breather. I promise i wont take your help for granted and will fulfil my promise.",
  "XXXMobileMovieClub: To use your credit, click the WAP link in the next txt message or click here>> http://wap.xxxmobilemovieclub.com?n=QJKGIGHJJGCBL",
  "Oh k...i'm watchin nina-15 si se halla... i'll b out soon",
  "England v Macedonia - dont miss the goals/team news. Txt ur national team to 87077 eg ENGLAND to 87077 Try:WALES, SCOTLAND 4txt/ú1.20 POBOXox36504W45WQ 16+",
  "I'm going to try for 2 months ha ha only joking",
  "Urgnt! call 09066350740 from landline. Your complimentary 4* Costa Del Sol Holiday or £5000 cash await collection SAE T&Cs PO Box 434 SK3 8WP 150ppm 18+",
  "WINNER! As a valued network customer you have been selected to receive a £900 prize reward! To claim call 09061701461. Claim code KL341. Valid 12 hours only.",
  "Did you catch the game last night? What a finish!",
  "URGENT: Your Amazon account has been compromised. Please login here to secure it: http://bit.ly/secure-account-99"
];
