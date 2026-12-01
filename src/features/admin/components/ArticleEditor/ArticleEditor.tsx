'use client';

import { Fragment } from 'react';
import { useEditor, EditorContent, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TiptapImage from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { DOMParser as PMDOMParser } from '@tiptap/pm/model';
import type { EditorView } from '@tiptap/pm/view';
import { marked } from 'marked';
import { useRef, useState, useTransition, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { createClient as createBrowserClient } from '@/lib/supabase/client';
import { useCreateArticle, useUpdateArticle, usePublishArticle } from '@/src/hooks/mutations/useArticleMutations';
import type { ArticleEntity } from '@/src/features/news/types/article.types';
import {
  CATEGORIES_BY_KIND,
  SLUG_PATTERN,
  type ArticleKind,
} from '@/backend/article/domain/articleKinds';
import styles from './ArticleEditor.module.css';

interface Props {
  article?: ArticleEntity;
  /** 새 글 작성 시 종류. 기존 글은 article.kind 를 따른다. */
  kind?: ArticleKind;
}

const CATEGORY_OPTION_LABELS: Record<string, string> = {
  company: '회사소식',
  construction: '건설소식',
  technology: '기술소식',
  service: '서비스 소개',
};

/** 영문 제목 → URL 슬러그 (예: "Meet RenameDP!" → "meet-renamedp") */
function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
}

type EditorLocale = 'ko' | 'en' | 'ja' | 'zh';

const LOCALE_TABS: Array<{ locale: EditorLocale; label: string }> = [
  { locale: 'ko', label: 'KR' },
  { locale: 'en', label: 'EN' },
  { locale: 'ja', label: 'JP' },
  { locale: 'zh', label: 'CN' },
];

const TITLE_PLACEHOLDERS: Record<EditorLocale, string> = {
  ko: '아티클 제목 (한국어)',
  en: 'Article Title (English)',
  ja: '記事タイトル (日本語)',
  zh: '文章标题（中文）',
};

const CONTENT_PLACEHOLDERS: Record<EditorLocale, string> = {
  ko: '본문을 작성하세요...',
  en: 'Enter article content in English...',
  ja: '日本語で記事の内容を入力してください...',
  zh: '请输入中文正文内容...',
};

/** Date/ISO 문자열을 <input type="date"> 용 'YYYY-MM-DD' 로 변환 */
function toDateInputValue(value: string | Date | null | undefined): string {
  if (!value) return '';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function pasteMarkdown(view: EditorView, event: ClipboardEvent): boolean {
  const clipboard = event.clipboardData;
  if (!clipboard) return false;
  if (clipboard.getData('text/html')) return false;
  const plain = clipboard.getData('text/plain');
  if (!plain) return false;

  const html = marked.parse(plain, { async: false, gfm: true, breaks: false }) as string;

  const dom = document.createElement('div');
  dom.innerHTML = html;
  const slice = PMDOMParser.fromSchema(view.state.schema).parseSlice(dom);
  view.dispatch(view.state.tr.replaceSelection(slice).scrollIntoView());
  event.preventDefault();
  return true;
}

export default function ArticleEditor({ article, kind: kindProp }: Props) {
  const isEdit = !!article;
  const kind: ArticleKind = article?.kind === 'blog' ? 'blog' : (kindProp ?? 'news');
  const isBlog = kind === 'blog';
  const categoryOptions = CATEGORIES_BY_KIND[kind];
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const coverFileInputRef = useRef<HTMLInputElement | null>(null);
  const editorRef = useRef<Editor | null>(null);
  const uploadTargetEditorRef = useRef<Editor | null>(null);
  const [pendingImages, setPendingImages] = useState<Record<string, File>>({});
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(article?.cover_img_url ?? null);
  const [pendingCoverFile, setPendingCoverFile] = useState<File | null>(null);
  const [pendingCoverPreview, setPendingCoverPreview] = useState<string | null>(null);

  const [title, setTitle] = useState(article?.title ?? '');
  const [titleEn, setTitleEn] = useState(article?.title_en ?? '');
  const [titleJa, setTitleJa] = useState(article?.title_ja ?? '');
  const [titleZh, setTitleZh] = useState(article?.title_zh ?? '');
  const [activeLocale, setActiveLocale] = useState<EditorLocale>('ko');
  const [isTranslating, setIsTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [category, setCategory] = useState<string>(
    article?.category ?? categoryOptions[0]
  );
  // 블로그 URL 슬러그 (/blog/{slug}). 뉴스는 사용하지 않는다.
  const [slug, setSlug] = useState<string>(article?.slug ?? '');
  const trimmedSlug = slug.trim();
  const slugError =
    isBlog && trimmedSlug && !SLUG_PATTERN.test(trimmedSlug)
      ? '영문 소문자, 숫자, 하이픈(-)만 사용할 수 있습니다.'
      : null;
  // 게시일. 정렬·표시 기준인 created_at 을 조정한다. (새 글은 저장 시 오늘 날짜 자동)
  const [publishedDate, setPublishedDate] = useState<string>(
    toDateInputValue(article?.created_at),
  );

  const createArticleMutation = useCreateArticle();
  const updateArticleMutation = useUpdateArticle();
  const publishArticleMutation = usePublishArticle();

  // 현재 아티클의 게시 상태 (저장/게시에 따라 갱신)
  const [status, setStatus] = useState<string>(article?.status ?? 'draft');
  const [currentArticleId, setCurrentArticleId] = useState<string | null>(article?.id ?? null);
  const [publishError, setPublishError] = useState<string | null>(null);
  const isPublished = status === 'published';

  const ImageWithTemp = TiptapImage.extend({
    addAttributes() {
      return {
        ...this.parent?.(),
        'data-temp-id': { default: null },
      };
    },
  });

  const handleImageUpload = async (file: File, targetEditor?: Editor | null) => {
    const activeEditor = targetEditor ?? editorRef.current;
    if (!activeEditor) return;
    setUploadError(null);

    const tempId = generateId();
    const tempUrl = URL.createObjectURL(file);
    setPendingImages((prev) => ({ ...prev, [tempId]: file }));

    activeEditor
      .chain()
      .focus()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .setImage({ src: tempUrl, alt: file.name, 'data-temp-id': tempId } as any)
      .run();
  };

  const openImagePicker = (targetEditor: Editor | null) => {
    if (!targetEditor) return;
    uploadTargetEditorRef.current = targetEditor;
    fileInputRef.current?.click();
  };

  const sharedExtensions = [
    StarterKit,
    ImageWithTemp,
    Link.configure({ openOnClick: false }),
  ];

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      ...sharedExtensions,
      Placeholder.configure({ placeholder: CONTENT_PLACEHOLDERS.ko }),
    ],
    content: article?.content ?? '',
    onCreate: ({ editor }) => {
      editorRef.current = editor;
    },
    onDestroy: () => {
      editorRef.current = null;
    },
    editorProps: {
      attributes: { class: styles.editorContent },
      handlePaste: (view, event) => {
        const items = Array.from(event.clipboardData?.items ?? []);
        const imageItem = items.find((item) => item.type.startsWith('image/'));
        if (imageItem) {
          const file = imageItem.getAsFile();
          if (file) {
            event.preventDefault();
            void handleImageUpload(file, editor);
            return true;
          }
        }
        return pasteMarkdown(view, event);
      },
      handleDrop: (_view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []);
        const imageFile = files.find((file) => file.type.startsWith('image/'));
        if (!imageFile) return false;
        event.preventDefault();
        void handleImageUpload(imageFile, editor);
        return true;
      },
    },
  });

  const editorEn = useEditor({
    immediatelyRender: false,
    extensions: [
      ...sharedExtensions,
      Placeholder.configure({ placeholder: CONTENT_PLACEHOLDERS.en }),
    ],
    content: article?.content_en ?? '',
    editorProps: {
      attributes: { class: styles.editorContent },
      handlePaste: (view, event) => {
        const items = Array.from(event.clipboardData?.items ?? []);
        const imageItem = items.find((item) => item.type.startsWith('image/'));
        if (imageItem) {
          const file = imageItem.getAsFile();
          if (file) {
            event.preventDefault();
            void handleImageUpload(file, editorEn);
            return true;
          }
        }
        return pasteMarkdown(view, event);
      },
      handleDrop: (_view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []);
        const imageFile = files.find((file) => file.type.startsWith('image/'));
        if (!imageFile) return false;
        event.preventDefault();
        void handleImageUpload(imageFile, editorEn);
        return true;
      },
    },
  });

  const editorJa = useEditor({
    immediatelyRender: false,
    extensions: [
      ...sharedExtensions,
      Placeholder.configure({ placeholder: CONTENT_PLACEHOLDERS.ja }),
    ],
    content: article?.content_ja ?? '',
    editorProps: {
      attributes: { class: styles.editorContent },
      handlePaste: (view, event) => {
        const items = Array.from(event.clipboardData?.items ?? []);
        const imageItem = items.find((item) => item.type.startsWith('image/'));
        if (imageItem) {
          const file = imageItem.getAsFile();
          if (file) {
            event.preventDefault();
            void handleImageUpload(file, editorJa);
            return true;
          }
        }
        return pasteMarkdown(view, event);
      },
      handleDrop: (_view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []);
        const imageFile = files.find((file) => file.type.startsWith('image/'));
        if (!imageFile) return false;
        event.preventDefault();
        void handleImageUpload(imageFile, editorJa);
        return true;
      },
    },
  });

  const editorZh = useEditor({
    immediatelyRender: false,
    extensions: [
      ...sharedExtensions,
      Placeholder.configure({ placeholder: CONTENT_PLACEHOLDERS.zh }),
    ],
    content: article?.content_zh ?? '',
    editorProps: {
      attributes: { class: styles.editorContent },
      handlePaste: (view, event) => {
        const items = Array.from(event.clipboardData?.items ?? []);
        const imageItem = items.find((item) => item.type.startsWith('image/'));
        if (imageItem) {
          const file = imageItem.getAsFile();
          if (file) {
            event.preventDefault();
            void handleImageUpload(file, editorZh);
            return true;
          }
        }
        return pasteMarkdown(view, event);
      },
      handleDrop: (_view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []);
        const imageFile = files.find((file) => file.type.startsWith('image/'));
        if (!imageFile) return false;
        event.preventDefault();
        void handleImageUpload(imageFile, editorZh);
        return true;
      },
    },
  });

  const localeEditors: Record<EditorLocale, Editor | null> = {
    ko: editor,
    en: editorEn,
    ja: editorJa,
    zh: editorZh,
  };

  const localeTitles: Record<EditorLocale, { value: string; setValue: (v: string) => void }> = {
    ko: { value: title, setValue: setTitle },
    en: { value: titleEn, setValue: setTitleEn },
    ja: { value: titleJa, setValue: setTitleJa },
    zh: { value: titleZh, setValue: setTitleZh },
  };

  const handleCoverFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (pendingCoverPreview) URL.revokeObjectURL(pendingCoverPreview);
    const preview = URL.createObjectURL(file);
    setPendingCoverFile(file);
    setPendingCoverPreview(preview);
    setCoverImageUrl(null);
    event.target.value = '';
  };

  const handleCoverClear = () => {
    if (pendingCoverPreview) URL.revokeObjectURL(pendingCoverPreview);
    setPendingCoverFile(null);
    setPendingCoverPreview(null);
    setCoverImageUrl(null);
  };

  const handleFileInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await handleImageUpload(file, uploadTargetEditorRef.current ?? editorRef.current);
    uploadTargetEditorRef.current = null;
    event.target.value = '';
  };

  const handleTranslate = async () => {
    const content = editor?.getHTML() ?? '';
    if (!title.trim()) { setTranslateError('한국어 제목을 입력해주세요.'); return; }
    if (!content || content === '<p></p>') { setTranslateError('한국어 본문을 작성해주세요.'); return; }

    const hasExistingTranslation = (['en', 'ja', 'zh'] as const).some((locale) => {
      const html = localeEditors[locale]?.getHTML();
      return localeTitles[locale].value.trim() || (html && html !== '<p></p>');
    });
    if (hasExistingTranslation) {
      const ok = window.confirm('영어/일본어/중국어에 이미 작성된 내용이 있으면 덮어씁니다. 계속하시겠습니까?');
      if (!ok) return;
    }

    setTranslateError(null);
    setIsTranslating(true);

    try {
      const response = await fetch('/api/admin/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content }),
      });

      if (!response.ok) {
        const detail = await response.json().catch(() => null);
        throw new Error(detail?.message ?? '번역 요청이 실패했습니다.');
      }

      const {
        titleEn: translatedTitleEn,
        titleJa: translatedTitleJa,
        titleZh: translatedTitleZh,
        contentEn,
        contentJa,
        contentZh,
      } = await response.json();

      setTitleEn(translatedTitleEn);
      setTitleJa(translatedTitleJa);
      setTitleZh(translatedTitleZh);
      editorEn?.commands.setContent(contentEn);
      editorJa?.commands.setContent(contentJa);
      editorZh?.commands.setContent(contentZh);
    } catch (error) {
      const message = error instanceof Error ? error.message : '번역 중 오류가 발생했습니다.';
      setTranslateError(message);
    } finally {
      setIsTranslating(false);
    }
  };

  const handlePublishToggle = () => {
    // 게시 내리기(unpublish)는 저장 없이 바로 처리
    if (isPublished) {
      const targetId = currentArticleId ?? article?.id;
      if (!targetId) { setPublishError('대상 아티클이 없습니다.'); return; }
      const ok = window.confirm('이 아티클을 사이트에서 내려 임시저장으로 되돌릴까요?');
      if (!ok) return;
      setPublishError(null);
      startTransition(async () => {
        try {
          const updated = await publishArticleMutation.mutateAsync({ id: targetId, unpublish: true });
          setStatus(updated.status);
        } catch (error) {
          setPublishError(error instanceof Error ? error.message : '게시 처리에 실패했습니다.');
        }
      });
      return;
    }

    // 게시: 먼저 현재 편집 내용(대표 이미지 포함)을 저장한 뒤 게시한다.
    // 이렇게 해야 새로 고른 이미지가 DB 의 cover_img_url 에 반영돼 게시 검증을 통과한다.
    const content = editor?.getHTML() ?? '';
    if (!title.trim()) { setServerError('제목을 입력해주세요.'); return; }
    if (!content || content === '<p></p>') { setServerError('본문을 작성해주세요.'); return; }
    if (isBlog && !trimmedSlug) { setServerError('URL 슬러그를 입력해주세요.'); return; }
    if (slugError) { setServerError(`URL 슬러그: ${slugError}`); return; }

    setServerError(null);
    setPublishError(null);
    startTransition(async () => {
      try {
        const saved = await saveArticle();
        const updated = await publishArticleMutation.mutateAsync({ id: saved.articleId, unpublish: false });
        setStatus(updated.status);
      } catch (error) {
        setPublishError(error instanceof Error ? error.message : '게시 처리에 실패했습니다.');
      }
    });
  };

  /**
   * 현재 편집 내용을 저장한다(생성/이미지 업로드/업데이트 일괄).
   * 저장된 articleId 와 cover URL 을 반환한다. 저장과 게시 양쪽에서 재사용.
   */
  const saveArticle = async (): Promise<{ articleId: string; coverUrl: string | null }> => {
    const content = editor?.getHTML() ?? '';
    setSaveSuccess(false);
    let createdArticleId: string | null = null;
    try {
      setIsUploading(true);
      setUploadError(null);

      const supabase = createBrowserClient();
      let articleId = currentArticleId ?? article?.id;

      if (!articleId) {
        const created = await createArticleMutation.mutateAsync({
          title,
          category,
          kind,
          slug: isBlog && trimmedSlug ? trimmedSlug : null,
          title_en: '',
          title_ja: '',
          title_zh: '',
          content: '',
          content_en: '',
          content_ja: '',
          content_zh: '',
          cover_img_url: null,
        });
        articleId = created.id;
        createdArticleId = created.id;
        setCurrentArticleId(created.id);
      }

      let nextContent = content;
      let nextContentEn = editorEn?.getHTML() ?? '';
      let nextContentJa = editorJa?.getHTML() ?? '';
      let nextContentZh = editorZh?.getHTML() ?? '';
      let resolvedCoverUrl: string | null = coverImageUrl;

        if (pendingCoverFile) {
          const objectKey = generateId();
          const ext = pendingCoverFile.name.split('.').pop() || 'png';
          const filePath = `articles/${articleId}/cover_${objectKey}.${ext}`;

          const { error: coverUploadError } = await supabase
            .storage
            .from('article-images')
            .upload(filePath, pendingCoverFile, { upsert: false, contentType: pendingCoverFile.type });

          if (coverUploadError) throw coverUploadError;

          const { data: coverPublicData } = supabase
            .storage
            .from('article-images')
            .getPublicUrl(filePath);

          resolvedCoverUrl = coverPublicData?.publicUrl ?? null;
        }

      const parser = new DOMParser();
      const docs = [
        { key: 'ko' as const, doc: parser.parseFromString(content, 'text/html') },
        { key: 'en' as const, doc: parser.parseFromString(nextContentEn, 'text/html') },
        { key: 'ja' as const, doc: parser.parseFromString(nextContentJa, 'text/html') },
        { key: 'zh' as const, doc: parser.parseFromString(nextContentZh, 'text/html') },
      ];
      const tempIds = Array.from(
        new Set(
          docs.flatMap(({ doc }) =>
            Array.from(doc.querySelectorAll('img[data-temp-id]'))
              .map((img) => img.getAttribute('data-temp-id'))
              .filter((tempId): tempId is string => Boolean(tempId))
          )
        )
      );
      const uploadedImageUrls = new Map<string, string>();

      for (const tempId of tempIds) {
        const file = pendingImages[tempId];
        if (!file) throw new Error('업로드할 이미지 파일을 찾을 수 없습니다.');

        const objectKey = generateId();
        const ext = file.name.split('.').pop() || 'png';
        const filePath = `articles/${articleId}/${objectKey}.${ext}`;

        const { error: storageError } = await supabase
          .storage
          .from('article-images')
          .upload(filePath, file, { upsert: false, contentType: file.type });

        if (storageError) throw storageError;

        const { data: publicData } = supabase
          .storage
          .from('article-images')
          .getPublicUrl(filePath);

        const imageUrl = publicData?.publicUrl;
        if (!imageUrl) throw new Error('이미지 URL을 가져오지 못했습니다.');

        const dimensions = await new Promise<{ width: number; height: number }>((resolve, reject) => {
          const imgEl = new window.Image();
          imgEl.onload = () => {
            URL.revokeObjectURL(imgEl.src);
            resolve({ width: imgEl.width, height: imgEl.height });
          };
          imgEl.onerror = () => reject(new Error('이미지 정보를 읽지 못했습니다.'));
          imgEl.src = URL.createObjectURL(file);
        });

        const res = await fetch('/api/article-images', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            article_id: articleId,
            image_url: imageUrl,
            alt: file.name,
            width: dimensions.width,
            height: dimensions.height,
            caption: null,
            sort_order: 0,
          }),
        });

        if (!res.ok) {
          const detail = await res.json().catch(() => null);
          throw new Error(detail?.error ?? '이미지 메타데이터 저장에 실패했습니다.');
        }

        uploadedImageUrls.set(tempId, imageUrl);
      }

      for (const { doc } of docs) {
        for (const img of Array.from(doc.querySelectorAll('img[data-temp-id]'))) {
          const tempId = img.getAttribute('data-temp-id');
          const imageUrl = tempId ? uploadedImageUrls.get(tempId) : null;
          if (!imageUrl) continue;
          img.setAttribute('src', imageUrl);
          img.removeAttribute('data-temp-id');
        }
      }

      nextContent = docs[0].doc.body.innerHTML;
      nextContentEn = docs[1].doc.body.innerHTML;
      nextContentJa = docs[2].doc.body.innerHTML;
      nextContentZh = docs[3].doc.body.innerHTML;

        await updateArticleMutation.mutateAsync({
          id: articleId,
          body: {
            title,
            title_en: titleEn,
            title_ja: titleJa,
            title_zh: titleZh,
            content: nextContent,
            content_en: nextContentEn,
            content_ja: nextContentJa,
            content_zh: nextContentZh,
            cover_img_url: resolvedCoverUrl,
            category,
            ...(isBlog ? { slug: trimmedSlug || null } : {}),
            // 값이 있을 때만 전송. 비우면 기존 게시일 유지(새 글은 생성 시 오늘 자동).
            ...(publishedDate ? { published_date: publishedDate } : {}),
          },
        });

      if (editor && nextContent !== content) {
        editor.commands.setContent(nextContent);
      }
      if (editorEn && nextContentEn !== (editorEn.getHTML() ?? '')) {
        editorEn.commands.setContent(nextContentEn);
      }
      if (editorJa && nextContentJa !== (editorJa.getHTML() ?? '')) {
        editorJa.commands.setContent(nextContentJa);
      }
      if (editorZh && nextContentZh !== (editorZh.getHTML() ?? '')) {
        editorZh.commands.setContent(nextContentZh);
      }

      setPendingImages({});
      if (pendingCoverPreview) URL.revokeObjectURL(pendingCoverPreview);
      setPendingCoverFile(null);
      setPendingCoverPreview(null);
      setCoverImageUrl(resolvedCoverUrl);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);

      if (!isEdit && createdArticleId) {
        router.replace(`/admin/articles/${createdArticleId}/edit`);
      }

      return { articleId, coverUrl: resolvedCoverUrl };
    } catch (error) {
      const message = error instanceof Error ? error.message : '저장에 실패했습니다.';
      setUploadError(message);

      if (!isEdit && createdArticleId) {
        await fetch(`/api/articles/${createdArticleId}`, { method: 'DELETE' });
        setCurrentArticleId(null);
      }
      throw error instanceof Error ? error : new Error(message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = () => {
    const content = editor?.getHTML() ?? '';
    if (!title.trim()) { setServerError('제목을 입력해주세요.'); return; }
    if (!content || content === '<p></p>') { setServerError('본문을 작성해주세요.'); return; }
    if (slugError) { setServerError(`URL 슬러그: ${slugError}`); return; }

    setServerError(null);
    startTransition(async () => {
      try {
        await saveArticle();
      } catch {
        // 에러는 saveArticle 내부에서 uploadError 로 표시됨
      }
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <div className={styles.meta}>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={styles.select}
          >
            {categoryOptions.map((value) => (
              <option key={value} value={value}>{CATEGORY_OPTION_LABELS[value] ?? value}</option>
            ))}
          </select>
          <label className={styles.dateField}>
            <span className={styles.dateLabel}>게시일</span>
            <input
              type="date"
              value={publishedDate}
              onChange={(e) => setPublishedDate(e.target.value)}
              className={styles.dateInput}
            />
          </label>
        </div>
        <div className={styles.actions}>
          {serverError && <span className={styles.errorMsg}>{serverError}</span>}
          {translateError && <span className={styles.errorMsg}>{translateError}</span>}
          {publishError && <span className={styles.errorMsg}>{publishError}</span>}
          {saveSuccess && <span className={styles.successMsg}>저장됨 ✓</span>}
          <span className={`${styles.statusBadge} ${isPublished ? styles.statusPublished : styles.statusDraft}`}>
            {isPublished ? '게시됨' : '임시저장'}
          </span>
          <button
            type="button"
            onClick={() => handleTranslate()}
            disabled={isTranslating || isPending || isUploading}
            className={styles.translateBtn}
          >
            {isTranslating ? '번역 중...' : '🌐 자동번역'}
          </button>
          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={isPending || isUploading || isTranslating}
            className={styles.publishBtn}
          >
            {isPending || isUploading ? '저장 중...' : '저장'}
          </button>
          <button
            type="button"
            onClick={() => handlePublishToggle()}
            disabled={isPending || isUploading || isTranslating}
            className={isPublished ? styles.unpublishBtn : styles.goLiveBtn}
          >
            {isPublished ? '게시 내리기' : '게시하기'}
          </button>
        </div>
      </div>

      <div className={styles.localeTabs}>
        {LOCALE_TABS.map(({ locale, label }, index) => (
          <Fragment key={locale}>
            {index > 0 && <span className={styles.localeDivider}>|</span>}
            <button
              type="button"
              className={`${styles.localeTab} ${activeLocale === locale ? styles.localeTabActive : ''}`}
              onClick={() => {
                if (locale !== 'ko') {
                  const targetEditor = localeEditors[locale];
                  const koHtml = editor?.getHTML();
                  const targetHtml = targetEditor?.getHTML();
                  if (targetEditor && koHtml && (!targetHtml || targetHtml === '<p></p>')) {
                    targetEditor.commands.setContent(koHtml);
                  }
                }
                setActiveLocale(locale);
              }}
            >
              {label}
            </button>
          </Fragment>
        ))}
      </div>

      {LOCALE_TABS.map(({ locale }) => activeLocale === locale && (
        <div key={locale} className={styles.titleRow}>
          <input
            type="text"
            value={localeTitles[locale].value}
            onChange={(e) => localeTitles[locale].setValue(e.target.value)}
            placeholder={TITLE_PLACEHOLDERS[locale]}
            className={styles.titleInput}
          />
        </div>
      ))}

      {isBlog && (
        <div className={styles.slugRow}>
          <label className={styles.slugField}>
            <span className={styles.slugLabel}>URL 슬러그</span>
            <span className={styles.slugPrefix}>/blog/</span>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              placeholder="rename-dp-introduction"
              className={styles.slugInput}
              spellCheck={false}
            />
          </label>
          <button
            type="button"
            className={styles.slugGenerateBtn}
            onClick={() => setSlug(slugify(titleEn))}
            disabled={!titleEn.trim()}
            title={titleEn.trim() ? '영문 제목으로 슬러그를 만듭니다' : '영문(EN) 제목을 먼저 입력하거나 자동번역하세요'}
          >
            영문 제목으로 생성
          </button>
          {slugError && <span className={styles.errorMsg}>{slugError}</span>}
        </div>
      )}

      <div className={styles.coverSection}>
        <div className={styles.coverHeader}>
          <span className={styles.coverTitle}>대표 이미지</span>
          <div className={styles.coverActions}>
            <button
              type="button"
              className={styles.coverUploadBtn}
              onClick={() => coverFileInputRef.current?.click()}
            >
              이미지 선택
            </button>
            {(coverImageUrl || pendingCoverPreview) && (
              <button
                type="button"
                className={styles.coverClearBtn}
                onClick={handleCoverClear}
              >
                제거
              </button>
            )}
          </div>
        </div>
        {(pendingCoverPreview || coverImageUrl) ? (
          <div className={styles.coverPreview}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={pendingCoverPreview ?? coverImageUrl ?? ''}
              alt="대표 이미지 미리보기"
              className={styles.coverPreviewImg}
            />
            {pendingCoverPreview && (
              <span className={styles.coverPendingBadge}>저장 시 업로드됩니다</span>
            )}
          </div>
        ) : (
          <p className={styles.coverHint}>대표 이미지를 선택해주세요.</p>
        )}
        <input
          ref={coverFileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleCoverFileChange}
        />
      </div>

      {LOCALE_TABS.map(({ locale }) => activeLocale === locale && (
        <div key={locale} className={styles.editorWrapper}>
          <Toolbar
            editor={localeEditors[locale]}
            onUploadClick={() => openImagePicker(localeEditors[locale])}
            isUploading={isUploading}
            uploadError={uploadError}
          />
          <EditorContent editor={localeEditors[locale]} className={styles.editorArea} />
        </div>
      ))}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileInputChange}
      />
    </div>
  );
}

function Toolbar({
  editor,
  onUploadClick,
  isUploading,
  uploadError,
}: {
  editor: Editor | null;
  onUploadClick: () => void;
  isUploading: boolean;
  uploadError: string | null;
}) {
  if (!editor) return null;

  const btn = (
    label: string,
    action: () => void,
    active?: boolean,
    disabled?: boolean
  ) => (
    <button
      key={label}
      type="button"
      onMouseDown={(e) => { e.preventDefault(); action(); }}
      disabled={disabled}
      className={`${styles.toolbarBtn} ${active ? styles.toolbarBtnActive : ''}`}
    >
      {label}
    </button>
  );

  return (
    <div className={styles.toolbar}>
      {btn('B', () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'))}
      {btn('I', () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'))}
      {btn('S', () => editor.chain().focus().toggleStrike().run(), editor.isActive('strike'))}
      <span className={styles.divider} />
      {btn('H1', () => editor.chain().focus().toggleHeading({ level: 1 }).run(), editor.isActive('heading', { level: 1 }))}
      {btn('H2', () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 }))}
      {btn('H3', () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive('heading', { level: 3 }))}
      <span className={styles.divider} />
      {btn('• 목록', () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'))}
      {btn('1. 목록', () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'))}
      {btn('" "', () => editor.chain().focus().toggleBlockquote().run(), editor.isActive('blockquote'))}
      {btn('{ }', () => editor.chain().focus().toggleCodeBlock().run(), editor.isActive('codeBlock'))}
      <span className={styles.divider} />
      {btn(
        '🔗 링크',
        () => {
          if (editor.isActive('link')) {
            editor.chain().focus().unsetLink().run();
            return;
          }
          const url = window.prompt('URL을 입력하세요');
          if (!url) return;
          editor.chain().focus().extendMarkRange('link').setLink({ href: url, target: '_blank' }).run();
        },
        editor.isActive('link'),
      )}
      {btn('—', () => editor.chain().focus().setHorizontalRule().run())}
      {btn(
        isUploading ? '이미지 업로드 중...' : '이미지 업로드',
        onUploadClick,
        false,
        isUploading
      )}
      {uploadError && <span className={styles.errorMsg}>{uploadError}</span>}
    </div>
  );
}
