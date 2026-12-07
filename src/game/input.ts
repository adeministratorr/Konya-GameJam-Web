export type VirtualControl = 'left' | 'right' | 'jump' | 'interact';

export interface InputFrame {
  left: boolean;
  right: boolean;
  jumpHeld: boolean;
  jumpPressed: boolean;
  interactPressed: boolean;
}

export interface InputCallbacks {
  onTogglePauseOrStart: () => void;
  onRequestRestart: () => void;
  onEscape: () => void;
}

export class GameInputController {
  private engaged = false;
  private dialogOpen = false;
  private keys = new Set<string>();
  private touchState: Record<VirtualControl, boolean> = {
    left: false,
    right: false,
    jump: false,
    interact: false,
  };
  private jumpEdge = false;
  private interactEdge = false;
  private callbacks: InputCallbacks;

  constructor(callbacks: InputCallbacks) {
    this.callbacks = callbacks;
  }

  public attach(): void {
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.clearAll);
  }

  public detach(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.clearAll);
    this.clearAll();
  }

  public setEngaged(engaged: boolean): void {
    this.engaged = engaged;
    if (!engaged) {
      this.clearAll();
    }
  }

  public setDialogOpen(open: boolean): void {
    this.dialogOpen = open;
    if (open) {
      this.clearAll();
    }
  }

  public isEngaged(): boolean {
    return this.engaged;
  }

  public clearAll = (): void => {
    this.keys.clear();
    this.touchState.left = false;
    this.touchState.right = false;
    this.touchState.jump = false;
    this.touchState.interact = false;
    this.jumpEdge = false;
    this.interactEdge = false;
  };

  public setVirtualControl(control: VirtualControl, active: boolean): void {
    const prev = this.touchState[control];
    this.touchState[control] = active;
    if (active && !prev) {
      if (control === 'jump') this.jumpEdge = true;
      if (control === 'interact') this.interactEdge = true;
    }
  }

  public consumeFrame(): InputFrame {
    const left =
      this.touchState.left ||
      this.keys.has('ArrowLeft') ||
      this.keys.has('KeyA');
    const right =
      this.touchState.right ||
      this.keys.has('ArrowRight') ||
      this.keys.has('KeyD');
    const jumpHeld =
      this.touchState.jump ||
      this.keys.has('Space') ||
      this.keys.has('ArrowUp') ||
      this.keys.has('KeyW');

    const frame: InputFrame = {
      left,
      right,
      jumpHeld,
      jumpPressed: this.jumpEdge,
      interactPressed: this.interactEdge,
    };

    this.jumpEdge = false;
    this.interactEdge = false;
    return frame;
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (!this.engaged) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    // Never hijack typing inside editable elements or native form controls
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }

    const code = e.code;

    if (code === 'Escape') {
      e.preventDefault();
      this.callbacks.onEscape();
      return;
    }

    // While a modal dialog is open, allow Space/Tab/Enter/Arrows to interact normally with dialog buttons
    if (this.dialogOpen) return;

    // Allow Space/Enter to activate focused buttons or links normally without hijacking
    if (
      (code === 'Space' || code === 'Enter') &&
      target &&
      (target.tagName === 'BUTTON' || target.tagName === 'A')
    ) {
      return;
    }

    if (code === 'KeyP') {
      e.preventDefault();
      if (!e.repeat) {
        this.callbacks.onTogglePauseOrStart();
      }
      return;
    }

    if (code === 'KeyR') {
      e.preventDefault();
      if (!e.repeat) {
        this.callbacks.onRequestRestart();
      }
      return;
    }

    const gameKeys = [
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'Space',
      'KeyA',
      'KeyD',
      'KeyW',
      'KeyE',
    ];

    if (!gameKeys.includes(code)) return;

    // Prevent page scrolling while actively playing inside the game console
    e.preventDefault();

    if (!this.keys.has(code)) {
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        this.jumpEdge = true;
      }
      if (code === 'KeyE') {
        this.interactEdge = true;
      }
    }
    this.keys.add(code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };
}
