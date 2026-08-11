import { create } from "zustand";
import { AudioSettings, ImageSettings } from "@/features/projects/types";

interface EditorState {
  activePanel: "assets" | "image" | "text" | "audio" | "output";
  selectedAssetId?: string;
  title: string;
  imageSettings?: ImageSettings;
  audioSettings?: AudioSettings;
  previewMode: "draft" | "full";
  setActivePanel: (panel: EditorState["activePanel"]) => void;
  setSelectedAssetId: (id?: string) => void;
  setTitle: (title: string) => void;
  setImageSettings: (settings: ImageSettings) => void;
  setAudioSettings: (settings: AudioSettings) => void;
  setPreviewMode: (mode: EditorState["previewMode"]) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  activePanel: "assets",
  title: "",
  previewMode: "draft",
  setActivePanel: (activePanel) => set({ activePanel }),
  setSelectedAssetId: (selectedAssetId) => set({ selectedAssetId }),
  setTitle: (title) => set({ title }),
  setImageSettings: (imageSettings) => set({ imageSettings }),
  setAudioSettings: (audioSettings) => set({ audioSettings }),
  setPreviewMode: (previewMode) => set({ previewMode })
}));
