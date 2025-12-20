
'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { useTheme } from '@/components/ThemeProvider';
import { cn } from '@/lib/utils';
import type { Theme } from '@/lib/themes';

type LogoPlacement = 'left' | 'center' | 'right';

const ThemeCard = ({ theme, currentTheme, onSelect }: { theme: Theme, currentTheme: string, onSelect: (themeName: string) => void }) => (
  <div
    className={cn(
      "cursor-pointer rounded-lg border-2 p-4 transition-all",
      currentTheme === theme.name ? "border-primary" : "border-border"
    )}
    onClick={() => onSelect(theme.name)}
  >
    <h3 className="font-semibold mb-2">{theme.name}</h3>
    <div className="flex gap-2">
      <div className="w-8 h-8 rounded-full" style={{ backgroundColor: `hsl(${theme.colors['--primary']})` }}></div>
      <div className="w-8 h-8 rounded-full" style={{ backgroundColor: `hsl(${theme.colors['--secondary']})` }}></div>
      <div className="w-8 h-8 rounded-full" style={{ backgroundColor: `hsl(${theme.colors['--background']})`, border: '1px solid hsl(var(--border))' }}></div>
    </div>
  </div>
);

export default function SettingsPage() {
  const [logo, setLogo] = useState<string | null>(null);
  const [logoPlacement, setLogoPlacement] = useState<LogoPlacement>('center');
  const [headerText, setHeaderText] = useState('COFFEE HOUSE');
  const [footerText, setFooterText] = useState('Thank you for your visit!');
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();
  const { theme, setTheme, availableThemes } = useTheme();
  const [notificationEmail, setNotificationEmail] = useState('');

  useEffect(() => {
    setIsClient(true);
    const savedLogo = localStorage.getItem('cafe-logo');
    if (savedLogo) {
      setLogo(savedLogo);
    }
    const savedPlacement = localStorage.getItem('cafe-logo-placement') as LogoPlacement;
    if (savedPlacement) {
        setLogoPlacement(savedPlacement);
    }
    const savedHeaderText = localStorage.getItem('cafe-invoice-header');
    if (savedHeaderText) {
        setHeaderText(savedHeaderText);
    }
    const savedFooterText = localStorage.getItem('cafe-invoice-footer');
    if (savedFooterText) {
        setFooterText(savedFooterText);
    }
    const savedEmail = localStorage.getItem('cafe-notification-email');
    if (savedEmail) {
      setNotificationEmail(savedEmail);
    }
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveGeneral = () => {
    localStorage.setItem('cafe-notification-email', notificationEmail);
    toast({ title: 'Success', description: 'General settings saved.' });
  }

  const handleSaveAppearance = () => {
    if (logo) {
      localStorage.setItem('cafe-logo', logo);
    } else {
      localStorage.removeItem('cafe-logo');
    }
    localStorage.setItem('cafe-logo-placement', logoPlacement);
    localStorage.setItem('cafe-invoice-header', headerText);
    localStorage.setItem('cafe-invoice-footer', footerText);

    toast({ title: 'Success', description: 'Appearance settings saved.' });
    window.dispatchEvent(new Event('storage')); // Notify other components of storage change
  };
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Settings</h1>
        <p className="text-muted-foreground">Manage your cafe's settings.</p>
      </div>
      <Tabs defaultValue="appearance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="printer">Printer</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>
                Manage general settings for your cafe.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currency">Currency Symbol</Label>
                <Input id="currency" defaultValue="₹" className="max-w-xs" />
                 <p className="text-sm text-muted-foreground">
                  This symbol will be used across the app.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notification-email">Notification Email</Label>
                <Input 
                  id="notification-email" 
                  type="email" 
                  placeholder="your-email@example.com"
                  value={notificationEmail}
                  onChange={(e) => setNotificationEmail(e.target.value)}
                  className="max-w-xs" 
                />
                 <p className="text-sm text-muted-foreground">
                  The email address to send EOD reports to.
                </p>
              </div>
              <Button onClick={handleSaveGeneral}>Save Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="printer">
          <Card>
            <CardHeader>
              <CardTitle>Printer Settings</CardTitle>
              <CardDescription>
                Configure your receipt printer.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label>Printer Type</Label>
                    <p className="text-sm text-muted-foreground">Currently configured for 80mm thermal printers.</p>
                </div>
                <Button disabled>Test Print</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>
                Customize the look and feel of your POS and invoices.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                 <div className="space-y-2">
                  <Label>Theme</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {availableThemes.map((t) => (
                        <ThemeCard key={t.name} theme={t} currentTheme={theme} onSelect={setTheme} />
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="logo-upload">Upload Logo</Label>
                    <Input id="logo-upload" type="file" className="max-w-xs" onChange={handleFileChange} accept="image/*"/>
                    <p className="text-sm text-muted-foreground">
                        The logo will appear on the print receipt and header. Recommended size: 100x100px.
                    </p>
                </div>
                 {isClient && logo && (
                  <div className="space-y-2">
                    <Label>Logo Preview</Label>
                    <div className="w-24 h-24 relative bg-muted rounded-md flex items-center justify-center">
                        <Image src={logo} alt="Logo preview" layout="fill" objectFit="contain" className="rounded-md" />
                    </div>
                  </div>
                )}
                 <div className="space-y-2">
                  <Label>Invoice Logo Placement</Label>
                  <RadioGroup
                    value={logoPlacement}
                    onValueChange={(value: LogoPlacement) => setLogoPlacement(value)}
                    className="flex space-x-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="left" id="placement-left" />
                      <Label htmlFor="placement-left">Left</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="center" id="placement-center" />
                      <Label htmlFor="placement-center">Center</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="right" id="placement-right" />
                      <Label htmlFor="placement-right">Right</Label>
                    </div>
                  </RadioGroup>
                  <p className="text-sm text-muted-foreground">
                    Select where the logo should appear on the printed invoice.
                  </p>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="invoice-header">Invoice Header Text</Label>
                    <Textarea 
                      id="invoice-header" 
                      value={headerText}
                      onChange={(e) => setHeaderText(e.target.value)}
                      placeholder="e.g., Your address, phone number, or a welcome message."
                      rows={3}
                    />
                    <p className="text-sm text-muted-foreground">
                        This text appears below the logo on the printed invoice.
                    </p>
                </div>

                 <div className="space-y-2">
                    <Label htmlFor="invoice-footer">Invoice Footer Text</Label>
                    <Textarea 
                      id="invoice-footer" 
                      value={footerText}
                      onChange={(e) => setFooterText(e.target.value)}
                      placeholder="e.g., Thank you! Visit again!"
                      rows={3}
                    />
                    <p className="text-sm text-muted-foreground">
                        This text appears at the very bottom of the printed invoice.
                    </p>
                </div>

                <Button onClick={handleSaveAppearance}>Save Appearance</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
