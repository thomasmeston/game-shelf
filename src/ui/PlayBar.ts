import type { GameEntry } from '../data/games';

export class PlayBar {
  private root: HTMLElement;
  private titleEl: HTMLElement;
  private statusEl: HTMLElement;
  private playBtn: HTMLButtonElement;
  private shelveBtn: HTMLButtonElement;
  private current: GameEntry | null = null;
  private onPlay: (game: GameEntry) => void;
  private onShelve: () => void;

  constructor(onPlay: (game: GameEntry) => void, onShelve: () => void) {
    this.onPlay = onPlay;
    this.onShelve = onShelve;
    this.root = document.getElementById('play-bar')!;
    this.titleEl = document.getElementById('play-bar-title')!;
    this.statusEl = document.getElementById('play-bar-status')!;
    this.playBtn = document.getElementById('play-btn') as HTMLButtonElement;
    this.shelveBtn = document.getElementById('shelve-btn') as HTMLButtonElement;

    this.playBtn.addEventListener('click', () => {
      if (this.current?.url && this.current.status === 'live') {
        this.onPlay(this.current);
      }
    });
    this.shelveBtn.addEventListener('click', () => this.onShelve());
  }

  show(game: GameEntry): void {
    this.current = game;
    this.root.hidden = false;
    this.titleEl.textContent = game.title;
    if (game.status === 'live' && game.url) {
      this.statusEl.textContent = game.inDevelopment
        ? 'In development · drag to read the back'
        : 'Ready · drag to read the back';
      this.playBtn.disabled = false;
      this.playBtn.textContent = 'Play';
    } else {
      this.statusEl.textContent = 'Coming soon';
      this.playBtn.disabled = true;
      this.playBtn.textContent = 'Soon';
    }
  }

  hide(): void {
    this.current = null;
    this.root.hidden = true;
  }
}
