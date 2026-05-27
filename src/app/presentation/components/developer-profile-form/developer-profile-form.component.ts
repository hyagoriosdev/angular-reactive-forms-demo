import { Component, OnInit, inject, signal, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormArray, FormGroup, FormControl, AbstractControl, ValidationErrors } from '@angular/forms';
import { Observable, timer } from 'rxjs';
import { map } from 'rxjs/operators';
import { MatIconModule } from '@angular/material/icon';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

// Async Validator
function usernameTakenValidator(control: AbstractControl): Observable<ValidationErrors | null> {
  return timer(500).pipe(
    map(() => {
      const takenUsernames = ['admin', 'angular', 'developer'];
      return takenUsernames.includes(control.value?.toLowerCase()) ? { usernameTaken: true } : null;
    })
  );
}

// Cross-field Validator
function matchPasswords(group: AbstractControl): ValidationErrors | null {
  const pass = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  if (!pass || !confirm) return null;
  return pass === confirm ? null : { passwordsMismatch: true };
}

@Component({
  selector: 'app-developer-profile-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule],
  template: `
    <div class="min-h-screen flex items-center justify-center p-4 py-12">
      <div class="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-8">
        
        <!-- Form Section -->
        <div class="md:col-span-7 bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 shadow-2xl backdrop-blur-sm">
          <div class="mb-8">
            <h1 class="text-2xl font-semibold text-zinc-100 flex items-center gap-3">
              <mat-icon class="text-indigo-400">code</mat-icon>
              Developer Profile
            </h1>
            <p class="text-xs text-zinc-500 uppercase tracking-widest mt-2">Reactive Forms Demo</p>
          </div>

          <form [formGroup]="profileForm" (ngSubmit)="onSubmit()" class="space-y-6">
            
            <!-- Basic Info -->
            <div class="space-y-4">
              <h3 class="text-sm font-medium text-zinc-300 border-b border-zinc-800 pb-2">Basic Information</h3>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="space-y-1 relative">
                  <label class="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Username</label>
                  <input 
                    type="text" 
                    formControlName="username"
                    class="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all placeholder:text-zinc-700"
                    placeholder="johndoe"
                  >
                  @if (username?.pending) {
                    <span class="absolute right-3 top-[30px] text-zinc-500">
                      <mat-icon class="animate-spin text-sm scale-75">sync</mat-icon>
                    </span>
                  }
                  @if (username?.invalid && (username?.dirty || username?.touched)) {
                    <div class="text-[10px] text-rose-400 mt-1">
                      @if (username?.errors?.['required']) { <span>Username is required.</span> }
                      @if (username?.errors?.['minlength']) { <span>Min 3 characters needed.</span> }
                      @if (username?.errors?.['usernameTaken']) { <span>Username is already taken.</span> }
                    </div>
                  }
                </div>

                <div class="space-y-1">
                  <label class="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Email Address</label>
                  <input 
                    type="email" 
                    formControlName="email"
                    class="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all placeholder:text-zinc-700"
                    placeholder="john@example.com"
                  >
                  @if (email?.invalid && (email?.dirty || email?.touched)) {
                    <div class="text-[10px] text-rose-400 mt-1">
                      @if (email?.errors?.['required']) { <span>Email is required.</span> }
                      @if (email?.errors?.['email']) { <span>Please enter a valid email.</span> }
                    </div>
                  }
                </div>
              </div>
            </div>

            <!-- Password Group -->
            <div formGroupName="passwords" class="space-y-4">
              <h3 class="text-sm font-medium text-zinc-300 border-b border-zinc-800 pb-2">Security</h3>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="space-y-1">
                  <label class="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Password</label>
                  <input 
                    type="password" 
                    formControlName="password"
                    class="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all"
                  >
                  @if (passwordsGroup?.get('password')?.invalid && passwordsGroup?.get('password')?.touched) {
                    <div class="text-[10px] text-rose-400 mt-1">
                      Minimum 6 characters.
                    </div>
                  }
                </div>
                <div class="space-y-1">
                  <label class="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Confirm Password</label>
                  <input 
                    type="password" 
                    formControlName="confirmPassword"
                    class="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all"
                  >
                  @if (passwordsGroup?.errors?.['passwordsMismatch'] && passwordsGroup?.get('confirmPassword')?.touched) {
                    <div class="text-[10px] text-rose-400 mt-1">
                      Passwords do not match.
                    </div>
                  }
                </div>
              </div>
            </div>

            <!-- Dynamic Form Array: Skills -->
            <div class="space-y-4">
              <div class="flex items-center justify-between border-b border-zinc-800 pb-2">
                <h3 class="text-sm font-medium text-zinc-300">Technical Skills</h3>
                <button 
                  type="button" 
                  (click)="addSkill()"
                  class="text-[10px] uppercase font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                >
                  <mat-icon class="text-sm scale-75">add</mat-icon> Add Skill
                </button>
              </div>

              <div formArrayName="skills" class="space-y-3">
                @for (skillCtrl of skills.controls; track index; let index = $index) {
                  <div [formGroupName]="index" class="flex items-start gap-3 bg-zinc-950/30 p-3 rounded-lg border border-zinc-800/50 animate-in fade-in slide-in-from-left-4 duration-300">
                    <div class="flex-1 grid grid-cols-2 gap-3">
                      <div>
                        <input 
                          type="text" 
                          formControlName="name"
                          class="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500/50 transition-all placeholder:text-zinc-700"
                          placeholder="Skill name (e.g. Angular)"
                        >
                        @if (skillCtrl.get('name')?.invalid && skillCtrl.get('name')?.touched) {
                          <div class="text-[10px] text-rose-400 mt-1">Name required</div>
                        }
                      </div>
                      <div>
                        <select 
                          formControlName="level"
                          class="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500/50 transition-all"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                          <option value="Expert">Expert</option>
                        </select>
                      </div>
                    </div>
                    <button 
                      type="button"
                      (click)="removeSkill(index)"
                      class="mt-1 text-zinc-600 hover:text-rose-400 transition-colors"
                      [disabled]="skills.length === 1"
                      [class.opacity-30]="skills.length === 1"
                    >
                      <mat-icon class="text-lg">delete_outline</mat-icon>
                    </button>
                  </div>
                }
              </div>
            </div>

            <!-- Preferences -->
            <div formGroupName="preferences" class="space-y-4 pt-2">
              <h3 class="text-sm font-medium text-zinc-300 border-b border-zinc-800 pb-2">Preferences</h3>
              
              <div class="flex items-center gap-6">
                <label class="flex items-center gap-2 cursor-pointer bg-zinc-900/50 px-3 py-2 rounded-lg border border-zinc-800 hover:border-zinc-700 transition">
                  <input type="radio" formControlName="theme" value="dark" class="form-radio text-indigo-500 bg-zinc-950 border-zinc-700 focus:ring-0 focus:ring-offset-0">
                  <span class="text-xs text-zinc-300">Dark Mode</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer bg-zinc-900/50 px-3 py-2 rounded-lg border border-zinc-800 hover:border-zinc-700 transition">
                  <input type="radio" formControlName="theme" value="light" class="form-radio text-indigo-500 bg-zinc-950 border-zinc-700 focus:ring-0 focus:ring-offset-0">
                  <span class="text-xs text-zinc-300">Light Mode</span>
                </label>
              </div>

              <label class="flex items-center gap-3 cursor-pointer group mt-4">
                <div class="relative flex items-center">
                  <input type="checkbox" formControlName="newsletter" class="peer sr-only">
                  <div class="w-10 h-5 bg-zinc-800 rounded-full peer peer-checked:bg-indigo-500/20 peer-checked:border-indigo-500/50 border border-zinc-700 transition-all"></div>
                  <div class="absolute left-1 top-1 w-3 h-3 bg-zinc-500 rounded-full transition-all peer-checked:translate-x-5 peer-checked:bg-indigo-400"></div>
                </div>
                <span class="text-xs text-zinc-400 group-hover:text-zinc-300">Subscribe to monthly newsletter</span>
              </label>
            </div>

            <!-- Submit Action -->
            <div class="pt-6 mt-6 border-t border-zinc-800/80">
              <button 
                type="submit" 
                [disabled]="profileForm.invalid || profileForm.pending"
                class="w-full bg-indigo-500 text-white font-medium py-3 rounded-xl hover:bg-indigo-600 focus:ring-2 focus:ring-indigo-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                @if (profileForm.pending) {
                  <mat-icon class="animate-spin text-sm">sync</mat-icon> Validating...
                } @else {
                  Save Profile
                }
              </button>
            </div>

          </form>
        </div>

        <!-- Real-time Form State Viewer (Right Column) -->
        <div class="md:col-span-5 flex flex-col gap-6">
          <div class="bg-zinc-900/30 border border-zinc-800/80 rounded-3xl p-6 h-full flex flex-col">
            <div class="flex items-center justify-between mb-4 pb-2 border-b border-zinc-800/50">
              <h4 class="text-xs font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                <mat-icon class="text-[16px] text-emerald-500">data_object</mat-icon>
                Form State
              </h4>
              <span class="px-2 py-0.5 rounded text-[10px] font-bold"
                [ngClass]="{
                  'bg-emerald-500/10 text-emerald-400': profileForm.valid,
                  'bg-rose-500/10 text-rose-400': profileForm.invalid,
                  'bg-amber-500/10 text-amber-400': profileForm.pending
                }"
              >
                {{ profileForm.status }}
              </span>
            </div>
            
            <div class="flex-1 bg-zinc-950/80 rounded-xl p-4 overflow-x-auto border border-zinc-800/50">
              <pre class="text-[11px] font-mono leading-relaxed text-zinc-300"><span class="text-pink-400">const</span> <span class="text-blue-300">formValue</span> = {{ profileForm.value | json }}</pre>
            </div>
            
            <div class="mt-4 pt-4 border-t border-zinc-800/50">
               <p class="text-[10px] text-zinc-500">
                 Reactive Forms allows synchronous synchronization with the UI. The JSON payload above reflects the underlying <code>FormGroup</code> value in real-time.
               </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: ``
})
export class DeveloperProfileFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  // Strongly typed form
  profileForm = this.fb.group({
    username: this.fb.control('', {
      validators: [Validators.required, Validators.minLength(3)],
      asyncValidators: [usernameTakenValidator],
      updateOn: 'change'
    }),
    email: this.fb.control('', [Validators.required, Validators.email]),
    passwords: this.fb.group({
      password: this.fb.control('', [Validators.required, Validators.minLength(6)]),
      confirmPassword: this.fb.control('', [Validators.required])
    }, { validators: matchPasswords }),
    skills: this.fb.array([
      this.fb.group({
        name: this.fb.control('', Validators.required),
        level: this.fb.control('Beginner')
      })
    ]),
    preferences: this.fb.group({
      theme: this.fb.control('dark'),
      newsletter: this.fb.control(false)
    })
  });

  // Getters for template readability
  get username() { return this.profileForm.get('username'); }
  get email() { return this.profileForm.get('email'); }
  get passwordsGroup() { return this.profileForm.get('passwords'); }
  get skills() { return this.profileForm.get('skills') as FormArray; }

  ngOnInit() {
    this.profileForm.get('preferences.theme')?.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(theme => {
        console.log(`Theme changed to ${theme}`);
      });
  }

  createSkillGroup(): FormGroup {
    return this.fb.group({
      name: this.fb.control('', Validators.required),
      level: this.fb.control('Beginner')
    });
  }

  addSkill() {
    this.skills.push(this.createSkillGroup());
  }

  removeSkill(index: number) {
    if (this.skills.length > 1) {
      this.skills.removeAt(index);
    }
  }

  onSubmit() {
    if (this.profileForm.valid) {
      console.log('Form Submitted', this.profileForm.value);
      // In a real app, send this.profileForm.getRawValue() to the backend
    } else {
      this.profileForm.markAllAsTouched();
    }
  }
}
