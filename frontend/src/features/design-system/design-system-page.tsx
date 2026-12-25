import { Check, Plus, Search, Sparkles, SwatchBook, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  BrandLogo,
  EmptyState,
  FormField,
  PageHeader,
  ThemeLangControls,
} from '../../components/shared';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Select,
  Skeleton,
} from '../../components/ui';

const COLOR_TOKENS = [
  { name: 'Accent', cssVar: '--accent' },
  { name: 'Accent 2', cssVar: '--accent-2' },
  { name: 'Success', cssVar: '--success' },
  { name: 'Warning', cssVar: '--warning' },
  { name: 'Danger', cssVar: '--danger' },
  { name: 'Info', cssVar: '--info' },
  { name: 'Surface', cssVar: '--surface' },
  { name: 'Subtle', cssVar: '--surface-subtle' },
] as const;

export function DesignSystemPage() {
  const [clicks, setClicks] = useState(0);
  const [sampleInput, setSampleInput] = useState('');
  const [sampleSelect, setSampleSelect] = useState('MEDIUM');

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Component Storybook"
        description="Live catalog of every reusable Nazem (نظم) base and shared component across Light/Dark & LTR/RTL."
        badge={
          <Badge variant="accent">
            <SwatchBook className="h-3 w-3" aria-hidden="true" />
            v1.0
          </Badge>
        }
        actions={<ThemeLangControls compact />}
      />

      {/* Colors & Brand */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Color Tokens & Signature Gradient</CardTitle>
            <CardDescription>Semantic CSS variables adapted for Light and Dark modes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="btn-accent-gradient flex h-14 items-center justify-between rounded-xl px-4 text-sm font-semibold text-white">
              <span>Brand Gradient</span>
              <span className="font-mono text-xs opacity-90">--accent-gradient</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {COLOR_TOKENS.map(({ name, cssVar }) => (
                <div
                  key={cssVar}
                  className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]"
                >
                  <div className="h-10 w-full" style={{ backgroundColor: `var(${cssVar})` }} />
                  <div className="p-2">
                    <p className="text-xs font-medium text-[var(--text)]">{name}</p>
                    <p className="truncate font-mono text-[10px] text-[var(--muted)]">{cssVar}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>BrandLogo</CardTitle>
            <CardDescription>Consistent Nazem (نظم) mark in every scale and icon-rail mode.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-6 py-6">
            <BrandLogo size="sm" />
            <BrandLogo size="md" showTagline />
            <BrandLogo size="md" iconOnly />
            <BrandLogo size="lg" centered />
          </CardContent>
        </Card>
      </div>

      {/* Buttons */}
      <Card>
        <CardHeader>
          <CardTitle>Button</CardTitle>
          <CardDescription>
            5 variants, 4 sizes, loading spinner, and icon support. Clicked{' '}
            <span className="font-semibold text-[var(--text)] tabular-nums">{clicks}</span> time(s).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button onClick={() => setClicks((c) => c + 1)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Primary
            </Button>
            <Button variant="secondary" onClick={() => setClicks((c) => c + 1)}>
              Secondary
            </Button>
            <Button variant="outline" onClick={() => setClicks((c) => c + 1)}>
              Outline
            </Button>
            <Button variant="ghost" onClick={() => setClicks((c) => c + 1)}>
              Ghost
            </Button>
            <Button variant="danger" onClick={() => setClicks((c) => c + 1)}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Danger
            </Button>
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--border)] pt-4">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
            <Button size="icon" variant="outline" aria-label="Check">
              <Check className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Form Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Input, Select & FormField</CardTitle>
          <CardDescription>Accessible form controls with icons, validation, and RTL padding.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FormField id="sb-search" label="With leading icon">
            <Input
              id="sb-search"
              value={sampleInput}
              leadingIcon={<Search className="h-4 w-4" />}
              placeholder="Search tasks..."
              onChange={(e) => setSampleInput(e.target.value)}
            />
          </FormField>

          <FormField id="sb-select" label="Select priority">
            <Select
              id="sb-select"
              value={sampleSelect}
              onChange={(e) => setSampleSelect(e.target.value)}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </Select>
          </FormField>

          <FormField id="sb-error" label="Error state" error="This field is required.">
            <Input id="sb-error" hasError placeholder="Invalid value" />
          </FormField>
        </CardContent>
      </Card>

      {/* Badges & Alerts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Badge</CardTitle>
            <CardDescription>Compact semantic pills with nowrap safety.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Badge variant="neutral">Neutral</Badge>
            <Badge variant="accent">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Accent
            </Badge>
            <Badge variant="success">Completed</Badge>
            <Badge variant="warning">High</Badge>
            <Badge variant="danger">Urgent</Badge>
            <Badge variant="info">In Progress</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Alert</CardTitle>
            <CardDescription>Accessible inline feedback banners with icons.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <Alert variant="info">Synced with Neon PostgreSQL.</Alert>
            <Alert variant="success">Preferences saved successfully.</Alert>
            <Alert variant="warning">Version conflict detected — refreshed latest task.</Alert>
            <Alert variant="danger">Invalid email or password.</Alert>
          </CardContent>
        </Card>
      </div>

      {/* Skeleton & EmptyState */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Skeleton & Card Footer</CardTitle>
            <CardDescription>Smooth loading placeholders before data resolves.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-12 w-full" />
          </CardContent>
          <CardFooter>
            <span className="text-xs text-[var(--muted)]">Footer slot</span>
            <Button size="sm" variant="secondary">
              Action
            </Button>
          </CardFooter>
        </Card>

        <EmptyState
          icon={<Sparkles className="h-6 w-6" />}
          title="EmptyState Component"
          description="Used across Tasks, Inbox, upcoming views, and signed-out prompts."
          action={<Button size="sm">Primary action</Button>}
        />
      </div>
    </div>
  );
}
