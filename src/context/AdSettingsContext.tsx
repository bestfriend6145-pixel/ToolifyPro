import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { siteConfig } from '../config/siteConfig';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { AdSettingsDoc } from '../types/blog';

export const DEFAULT_AD_SETTINGS: AdSettingsDoc = {
  adsenseEnabled: siteConfig.adsense.enabled,
  adsensePublisherId: siteConfig.adsense.publisherId,
  showPlaceholders: siteConfig.adsense.showMarkedAdSpacesWhenDisabled,
  networkLabel: 'Google AdSense',
  headerEnabled: true,
  homepageEnabled: true,
  blogSidebarEnabled: true,
  inArticleEnabled: true,
  belowArticleEnabled: true,
  footerEnabled: true,
  headerSlotId: siteConfig.adsense.slots.headerBanner.slotId,
  homepageSlotId: siteConfig.adsense.slots.homepageMiddle.slotId,
  blogSidebarSlotId: siteConfig.adsense.slots.blogSidebar.slotId,
  inArticleSlotId: siteConfig.adsense.slots.inArticle.slotId,
  belowArticleSlotId: siteConfig.adsense.slots.belowArticle.slotId,
  footerSlotId: siteConfig.adsense.slots.footerBanner.slotId,
  inArticleAfterParagraph: 2,
  nativeBannerEnabled: siteConfig.nativeBanner.enabled,
  nativeBannerPlacement: (
    [
      'headerBanner',
      'homepageMiddle',
      'blogSidebar',
      'inArticle',
      'belowArticle',
      'footerBanner',
    ] as const
  ).includes(siteConfig.nativeBanner.placement as AdSettingsDoc['nativeBannerPlacement'])
    ? (siteConfig.nativeBanner.placement as AdSettingsDoc['nativeBannerPlacement'])
    : 'footerBanner',
  nativeBannerScriptUrl: siteConfig.nativeBanner.scriptSrc,
  nativeBannerContainerId: siteConfig.nativeBanner.containerId,
};

interface AdSettingsContextValue {
  settings: AdSettingsDoc;
  loaded: boolean;
  refreshSettings: () => Promise<void>;
  saveSettings: (next: Omit<AdSettingsDoc, 'updatedBy' | 'updatedAt'>) => Promise<void>;
}

const AdSettingsContext = createContext<AdSettingsContextValue | undefined>(undefined);

export function AdSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AdSettingsDoc>(DEFAULT_AD_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  const refreshSettings = useCallback(async () => {
    try {
      const snap = await getDoc(doc(db, 'adSettings', 'config'));
      if (snap.exists()) {
        const data = snap.data() as Partial<AdSettingsDoc>;
        setSettings({
          ...DEFAULT_AD_SETTINGS,
          ...data,
        });
      }
    } catch {
      // Keep safe defaults from siteConfig if document absent or offline
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  const saveSettings = useCallback(
    async (next: Omit<AdSettingsDoc, 'updatedBy' | 'updatedAt'>) => {
      const uid = auth.currentUser?.uid;
      if (!uid) {
        throw new Error('You must be signed in as an admin to save ad settings.');
      }

      const payload = {
        adsenseEnabled: Boolean(next.adsenseEnabled),
        adsensePublisherId: next.adsensePublisherId.trim().slice(0, 64),
        showPlaceholders: Boolean(next.showPlaceholders),
        networkLabel: (next.networkLabel.trim() || 'Google AdSense').slice(0, 80),
        headerEnabled: Boolean(next.headerEnabled),
        homepageEnabled: Boolean(next.homepageEnabled),
        blogSidebarEnabled: Boolean(next.blogSidebarEnabled),
        inArticleEnabled: Boolean(next.inArticleEnabled),
        belowArticleEnabled: Boolean(next.belowArticleEnabled),
        footerEnabled: Boolean(next.footerEnabled),
        headerSlotId: next.headerSlotId.replace(/\D/g, '').slice(0, 40),
        homepageSlotId: next.homepageSlotId.replace(/\D/g, '').slice(0, 40),
        blogSidebarSlotId: next.blogSidebarSlotId.replace(/\D/g, '').slice(0, 40),
        inArticleSlotId: next.inArticleSlotId.replace(/\D/g, '').slice(0, 40),
        belowArticleSlotId: next.belowArticleSlotId.replace(/\D/g, '').slice(0, 40),
        footerSlotId: next.footerSlotId.replace(/\D/g, '').slice(0, 40),
        inArticleAfterParagraph: Math.max(1, Math.min(10, Math.round(next.inArticleAfterParagraph))),
        nativeBannerEnabled: Boolean(next.nativeBannerEnabled),
        nativeBannerPlacement: next.nativeBannerPlacement,
        nativeBannerScriptUrl: next.nativeBannerScriptUrl.trim().slice(0, 300),
        nativeBannerContainerId: next.nativeBannerContainerId.trim().slice(0, 120),
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      };

      const path = 'adSettings/config';
      try {
        await setDoc(doc(db, 'adSettings', 'config'), payload);
        setSettings({
          ...DEFAULT_AD_SETTINGS,
          ...payload,
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    []
  );

  return (
    <AdSettingsContext.Provider value={{ settings, loaded, refreshSettings, saveSettings }}>
      {children}
    </AdSettingsContext.Provider>
  );
}

export function useAdSettings() {
  const ctx = useContext(AdSettingsContext);
  if (!ctx) {
    throw new Error('useAdSettings must be used inside AdSettingsProvider');
  }
  return ctx;
}
