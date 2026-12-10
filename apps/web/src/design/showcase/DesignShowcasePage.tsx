import { type ReactNode, useState } from 'react';
import { Bell, Heart, Moon, Plus, Sun } from 'lucide-react';

import { setTheme, useTheme } from '@shared/lib/theme';

import {
  celebrate,
  EmptyState,
  ErrorState,
  Skeleton,
  SkeletonSwap,
  toast,
  TodaySkeleton,
} from '../feedback';
import { MannequinLoader, PlanGenerationLoader, Spinner, SplashLoader } from '../loaders';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Chip,
  Dialog,
  IconButton,
  NumberTicker,
  ProgressRing,
  SegmentedControl,
  Sheet,
  Slider,
  Stepper,
  TextField,
  Toggle,
} from '../primitives';
import { ACTIVITY_META } from '../tokens';
import { circularReveal, StaggerItem, StaggerList } from '../transitions';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-heading font-semibold text-fg-2">{title}</h2>
      {children}
    </section>
  );
}

/** Dev-only living style guide for the design & motion system (/design). */
export default function DesignShowcasePage() {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [chips, setChips] = useState<string[]>(['strength']);
  const [toggle, setToggle] = useState(true);
  const [check, setCheck] = useState(false);
  const [seg, setSeg] = useState<'week' | 'month' | 'year'>('week');
  const [slider, setSlider] = useState(45);
  const [step, setStep] = useState(1);
  const [ticker, setTicker] = useState(1280);
  const [sheet, setSheet] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [skeleton, setSkeleton] = useState(false);
  const [gen, setGen] = useState<'idle' | 'running' | 'done'>('idle');
  const [splash, setSplash] = useState(false);

  return (
    <div className="mx-auto max-w-5xl space-y-12 px-6 py-10">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-display font-semibold">Design system</h1>
          <p className="mt-2 text-fg-2">
            Tokens, motion and components — every screen is built from these.
          </p>
        </div>
        <IconButton
          variant="surface"
          label="Toggle theme"
          icon={theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
          onClick={(e) =>
            circularReveal(e.clientX, e.clientY, () =>
              setTheme(theme === 'dark' ? 'light' : 'dark'),
            )
          }
        />
      </header>

      <Section title="Color & activity hues">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {Object.entries(ACTIVITY_META).map(([key, meta]) => (
            <div key={key} className="rounded-xl border border-border p-3">
              <div className="h-14 rounded-lg" style={{ background: meta.cssVar }} />
              <p className="mt-2 text-sm font-medium">{meta.label}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            'bg',
            'surface-1',
            'surface-2',
            'surface-3',
            'accent',
            'success',
            'warning',
            'danger',
          ].map((c) => (
            <div
              key={c}
              className="flex items-center gap-2 rounded-full border border-border py-1 pr-3 pl-1 text-xs"
            >
              <span
                className="size-6 rounded-full border border-border"
                style={{ background: `var(--${c})` }}
              />
              {c}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Typography">
        <p className="text-display font-semibold">Display — Push past it</p>
        <p className="text-title font-semibold">Title — Full Body A</p>
        <p className="text-heading font-semibold">Heading — Today’s session</p>
        <p className="text-fg-2">Body — Your plan adapts every week based on how you trained.</p>
        <p className="tabular text-3xl font-semibold">1,284 · 03:45 · 92.5 kg</p>
      </Section>

      <Section title="Buttons & micro-interactions">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            loading={loading}
            success={success}
            magnetic
            onClick={() => {
              setLoading(true);
              setTimeout(() => {
                setLoading(false);
                setSuccess(true);
                setTimeout(() => setSuccess(false), 1400);
              }, 1200);
            }}
          >
            Save workout
          </Button>
          <Button variant="secondary" leftIcon={<Plus className="size-4" />}>
            Secondary
          </Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Delete</Button>
          <IconButton label="Like" icon={<Heart className="size-5" />} variant="surface" />
          <IconButton label="Notify" icon={<Bell className="size-5" />} variant="accent" />
        </div>
        <div className="flex flex-wrap gap-2">
          {(['strength', 'running', 'yoga', 'pilates', 'hiit', 'mobility'] as const).map((a) => (
            <Chip
              key={a}
              color={ACTIVITY_META[a].cssVar}
              selected={chips.includes(a)}
              onToggle={(on) => setChips((c) => (on ? [...c, a] : c.filter((x) => x !== a)))}
            >
              {ACTIVITY_META[a].label}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>Neutral</Badge>
          <Badge tone="accent">New PR</Badge>
          <Badge tone="success">Completed</Badge>
          <Badge tone="warning">Deload week</Badge>
          <Badge tone="premium">Premium</Badge>
        </div>
      </Section>

      <Section title="Form controls">
        <div className="grid gap-4 md:grid-cols-2">
          <TextField label="Email" type="email" />
          <TextField label="With error" error="Enter a valid email address" />
          <Toggle
            checked={toggle}
            onChange={setToggle}
            label="Workout reminders"
            description="A gentle nudge if you haven’t trained in 3 days"
          />
          <Checkbox
            checked={check}
            onChange={setCheck}
            label="I have a heart condition"
            description="Switches your plan to conservative mode"
          />
          <Slider
            label="Session length"
            value={slider}
            onChange={setSlider}
            min={15}
            max={90}
            step={5}
            formatValue={(v) => `${v} min`}
          />
          <div className="space-y-3">
            <SegmentedControl
              label="Range"
              value={seg}
              onChange={setSeg}
              options={[
                { value: 'week', label: 'Week' },
                { value: 'month', label: 'Month' },
                { value: 'year', label: 'Year' },
              ]}
            />
            <Stepper steps={6} current={step} />
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                Back
              </Button>
              <Button size="sm" onClick={() => setStep((s) => Math.min(5, s + 1))}>
                Next
              </Button>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Data display">
        <div className="flex flex-wrap items-center gap-8">
          <ProgressRing
            label="Rings"
            rings={[
              { value: 0.8, color: 'var(--accent)' },
              { value: 0.5, color: 'var(--act-running)' },
              { value: 1, color: 'var(--act-yoga)' },
            ]}
          >
            <span className="text-2xl font-semibold">80%</span>
          </ProgressRing>
          <button
            type="button"
            className="text-left"
            onClick={() => setTicker((t) => t + Math.round(Math.random() * 400))}
          >
            <p className="text-5xl font-semibold">
              <NumberTicker value={ticker} />
            </p>
            <p className="text-sm text-muted">kg lifted (tap to add)</p>
          </button>
        </div>
      </Section>

      <Section title="Cards & lists">
        <StaggerList className="grid gap-3 sm:grid-cols-3">
          {['Full Body A', 'Easy Run', 'Balance Flow'].map((t) => (
            <StaggerItem key={t}>
              <Card interactive>
                <p className="font-semibold">{t}</p>
                <p className="text-sm text-muted">Hover me — lift + spotlight</p>
              </Card>
            </StaggerItem>
          ))}
        </StaggerList>
      </Section>

      <Section title="Overlays & feedback">
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setSheet(true)}>
            Open sheet
          </Button>
          <Button variant="secondary" onClick={() => setDialog(true)}>
            Open dialog
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast.success('Workout saved', {
                action: { label: 'Undo', onClick: () => toast('Restored') },
              })
            }
          >
            Toast + undo
          </Button>
          <Button variant="secondary" onClick={() => celebrate('workout')}>
            Confetti
          </Button>
          <Button variant="secondary" onClick={() => celebrate('pr')}>
            PR burst
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setSplash(true);
              setTimeout(() => setSplash(false), 2200);
            }}
          >
            Splash
          </Button>
        </div>
        <Sheet
          open={sheet}
          onOpenChange={setSheet}
          title="Swap exercise"
          description="Drag down to dismiss."
        >
          <p className="text-fg-2">Bottom sheets snap with velocity and trap focus.</p>
          <Button className="mt-4" fullWidth onClick={() => setSheet(false)}>
            Done
          </Button>
        </Sheet>
        <Dialog
          open={dialog}
          onOpenChange={setDialog}
          title="Delete workout?"
          description="This can’t be undone."
        >
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setDialog(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => setDialog(false)}>
              Delete
            </Button>
          </div>
        </Dialog>
        {splash && <SplashLoader />}
      </Section>

      <Section title="Skeletons & loaders">
        <div className="flex flex-wrap items-center gap-6">
          <Spinner />
          <div className="h-48 w-40 rounded-xl border border-border">
            <MannequinLoader />
          </div>
          <div className="w-64 space-y-2">
            <Skeleton className="h-24" />
            <Skeleton shape="text" />
            <Skeleton shape="text" className="w-1/2" />
          </div>
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            setSkeleton(true);
            setTimeout(() => setSkeleton(false), 1600);
          }}
        >
          Simulate load
        </Button>
        <SkeletonSwap loading={skeleton} skeleton={<TodaySkeleton />}>
          <Card padding="lg">
            <p className="font-semibold">Content cross-faded in ✓</p>
          </Card>
        </SkeletonSwap>
        <Card padding="lg" className="grid place-items-center">
          {gen === 'idle' ? (
            <Button
              onClick={() => {
                setGen('running');
                setTimeout(() => setGen('done'), 6000);
              }}
            >
              Generate plan
            </Button>
          ) : (
            <PlanGenerationLoader
              stages={[
                'Analyzing your goals',
                'Protecting your knee',
                'Selecting exercises',
                'Balancing your week',
              ]}
              done={gen === 'done'}
              onComplete={() => {
                setGen('idle');
                celebrate('milestone');
              }}
            />
          )}
        </Card>
      </Section>

      <Section title="States">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <EmptyState
              title="No workouts yet"
              description="Your progress will appear here after your first session."
              illustration="chart"
              action={<Button size="sm">Start today’s workout</Button>}
            />
          </Card>
          <ErrorState onRetry={() => toast('Retrying…')} />
        </div>
      </Section>
    </div>
  );
}
