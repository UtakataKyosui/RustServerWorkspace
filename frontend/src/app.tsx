import { useEffect, useState } from 'react';
import * as api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { Loader2, Moon, Sun, Plus, X, Trash2, Package, MapPin, Tag, Tags } from 'lucide-react';

type View = 'items' | 'storage' | 'tags';

export default function App() {
    const [view, setView] = useState<View>('items');
    const [items, setItems] = useState<api.Item[]>([]);
    const [mainTags, setMainTags] = useState<api.MainTag[]>([]);
    const [subTags, setSubTags] = useState<api.SubTag[]>([]);
    const [storageLocations, setStorageLocations] = useState<api.StorageLocation[]>([]);
    const [darkMode, setDarkMode] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadData();
        const savedDarkMode = localStorage.getItem('darkMode') === 'true';
        setDarkMode(savedDarkMode);
    }, []);

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('darkMode', String(darkMode));
    }, [darkMode]);

    async function loadData() {
        try {
            setLoading(true);
            setError(null);
            const [itemsData, mainTagsData, subTagsData, storageData] = await Promise.all([
                api.fetchItems(),
                api.fetchMainTags(),
                api.fetchSubTags(),
                api.fetchStorageLocations(),
            ]);
            setItems(itemsData);
            setMainTags(mainTagsData);
            setSubTags(subTagsData);
            setStorageLocations(storageData);
        } catch (err) {
            setError('データの読み込みに失敗しました');
            console.error('Failed to load data:', err);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
            <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-lg sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
                        <Package className="inline-block mr-2 h-6 w-6" aria-hidden="true" />
                        家の中のもの管理
                    </h1>
                    <div className="flex items-center gap-3">
                        <Label htmlFor="dark-mode-toggle" className="sr-only">
                            ダークモード切替
                        </Label>
                        <div className="flex items-center gap-2">
                            <Sun className="h-4 w-4" aria-hidden="true" />
                            <Switch
                                id="dark-mode-toggle"
                                checked={darkMode}
                                onCheckedChange={setDarkMode}
                                aria-label="ダークモード切替"
                            />
                            <Moon className="h-4 w-4" aria-hidden="true" />
                        </div>
                    </div>
                </div>
            </header>
            <nav className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700" role="navigation" aria-label="メインナビゲーション">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex space-x-2 py-2" role="tablist">
                        <Button
                            variant={view === 'items' ? 'default' : 'ghost'}
                            onClick={() => setView('items')}
                            role="tab"
                            aria-selected={view === 'items'}
                            aria-controls="items-panel"
                        >
                            <Package className="mr-2 h-4 w-4" aria-hidden="true" />
                            アイテム
                        </Button>
                        <Button
                            variant={view === 'storage' ? 'default' : 'ghost'}
                            onClick={() => setView('storage')}
                            role="tab"
                            aria-selected={view === 'storage'}
                            aria-controls="storage-panel"
                        >
                            <MapPin className="mr-2 h-4 w-4" aria-hidden="true" />
                            収納場所
                        </Button>
                        <Button
                            variant={view === 'tags' ? 'default' : 'ghost'}
                            onClick={() => setView('tags')}
                            role="tab"
                            aria-selected={view === 'tags'}
                            aria-controls="tags-panel"
                        >
                            <Tag className="mr-2 h-4 w-4" aria-hidden="true" />
                            タグ
                        </Button>
                    </div>
                </div>
            </nav>
            <main className="max-w-7xl mx-auto px-4 py-8">
                {loading ? (
                    <div className="flex items-center justify-center min-h-[400px]" role="status" aria-live="polite">
                        <Loader2 className="h-12 w-12 animate-spin text-blue-600 dark:text-blue-400" />
                        <span className="sr-only">読み込み中...</span>
                    </div>
                ) : error ? (
                    <Card className="border-red-200 dark:border-red-800">
                        <CardHeader>
                            <CardTitle className="text-red-600 dark:text-red-400">エラー</CardTitle>
                            <CardDescription>{error}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button onClick={loadData} variant="outline">
                                再読み込み
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        {view === 'items' && (
                            <div role="tabpanel" id="items-panel" aria-labelledby="items-tab">
                                <ItemsView items={items} mainTags={mainTags} subTags={subTags} storageLocations={storageLocations} onReload={loadData} />
                            </div>
                        )}
                        {view === 'storage' && (
                            <div role="tabpanel" id="storage-panel" aria-labelledby="storage-tab">
                                <StorageView storageLocations={storageLocations} mainTags={mainTags} onReload={loadData} />
                            </div>
                        )}
                        {view === 'tags' && (
                            <div role="tabpanel" id="tags-panel" aria-labelledby="tags-tab">
                                <TagsView mainTags={mainTags} subTags={subTags} onReload={loadData} />
                            </div>
                        )}
                    </>
                )}
            </main>
            <Toaster richColors position="top-center" />
        </div>
    );
}

function ItemsView({ items, mainTags, subTags, storageLocations, onReload }: {
    items: api.Item[];
    mainTags: api.MainTag[];
    subTags: api.SubTag[];
    storageLocations: api.StorageLocation[];
    onReload: () => void;
}) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [mainTagId, setMainTagId] = useState('');
    const [storageLocationId, setStorageLocationId] = useState('');
    const [selectedSubTags, setSelectedSubTags] = useState<number[]>([]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        if (!mainTagId) {
            toast.error('メインタグを選択してください');
            return;
        }

        setLoading(true);
        try {
            await api.createItem({
                name,
                description: description || undefined,
                main_tag_id: Number(mainTagId),
                storage_location_id: storageLocationId ? Number(storageLocationId) : undefined,
                sub_tag_ids: selectedSubTags,
            });
            setOpen(false);
            setName('');
            setDescription('');
            setMainTagId('');
            setStorageLocationId('');
            setSelectedSubTags([]);
            toast.success('アイテムを作成しました');
            onReload();
        } catch (err) {
            console.error('Failed to create item:', err);
            toast.error('アイテムの作成に失敗しました');
        } finally {
            setLoading(false);
        }
    }

    const filteredStorageLocations = mainTagId
        ? storageLocations.filter((s) => s.main_tag_id === Number(mainTagId))
        : [];

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                    <Package className="inline-block mr-2 h-6 w-6" aria-hidden="true" />
                    アイテム一覧
                </h2>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
                            新規作成
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" aria-describedby="item-dialog-description">
                        <DialogHeader>
                            <DialogTitle>新しいアイテムを作成</DialogTitle>
                            <DialogDescription id="item-dialog-description">
                                アイテムの詳細情報を入力してください
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="item-name">名前 <span className="text-red-500" aria-label="必須">*</span></Label>
                                <Input
                                    id="item-name"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="アイテム名を入力"
                                    aria-required="true"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="item-description">説明</Label>
                                <Textarea
                                    id="item-description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="説明を入力（任意）"
                                    rows={3}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="item-main-tag">メインタグ <span className="text-red-500" aria-label="必須">*</span></Label>
                                <Select
                                    value={mainTagId}
                                    onValueChange={(value) => {
                                        setMainTagId(value);
                                        setStorageLocationId('');
                                    }}
                                >
                                    <SelectTrigger id="item-main-tag" aria-required="true">
                                        <SelectValue placeholder="メインタグを選択" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {mainTags.length > 0 ? (
                                            mainTags.map((t) => (
                                                <SelectItem key={t.id} value={String(t.id)}>
                                                    {t.name}
                                                </SelectItem>
                                            ))
                                        ) : (
                                            <div className="px-2 py-1.5 text-sm text-gray-500">メインタグがありません</div>
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="item-storage">収納場所</Label>
                                <Select
                                    value={storageLocationId}
                                    onValueChange={(value) => {
                                        if (value === "none") {
                                            setStorageLocationId('');
                                        } else {
                                            setStorageLocationId(value);
                                        }
                                    }}
                                    disabled={!mainTagId}
                                >
                                    <SelectTrigger id="item-storage">
                                        <SelectValue placeholder={mainTagId ? "収納場所を選択（任意）" : "先にメインタグを選択してください"} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">なし</SelectItem>
                                        {filteredStorageLocations.map((s) => (
                                            <SelectItem key={s.id} value={String(s.id)}>
                                                {s.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    メインタグが一致する収納場所のみ表示されます
                                </p>
                            </div>
                            <div className="space-y-2">
                                <Label>サブタグ</Label>
                                <div className="space-y-2 max-h-40 overflow-y-auto border rounded-xl p-3">
                                    {subTags.length > 0 ? (
                                        subTags.map((t) => (
                                            <div key={t.id} className="flex items-center space-x-2">
                                                <input
                                                    type="checkbox"
                                                    id={`subtag-${t.id}`}
                                                    checked={selectedSubTags.includes(t.id)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedSubTags([...selectedSubTags, t.id]);
                                                        } else {
                                                            setSelectedSubTags(selectedSubTags.filter((id) => id !== t.id));
                                                        }
                                                    }}
                                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                />
                                                <Label htmlFor={`subtag-${t.id}`} className="cursor-pointer font-normal">
                                                    {t.name}
                                                </Label>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-gray-500 dark:text-gray-400">サブタグがありません</p>
                                    )}
                                </div>
                            </div>
                            <div className="flex gap-2 pt-4">
                                <Button type="button" variant="outline" onClick={() => setOpen(false)} className="flex-1">
                                    キャンセル
                                </Button>
                                <Button type="submit" disabled={loading} className="flex-1">
                                    {loading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                                            <span>作成中...</span>
                                        </>
                                    ) : (
                                        '作成'
                                    )}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                    <Card key={item.id} className="hover:shadow-2xl transition-shadow">
                        <CardHeader>
                            <CardTitle className="flex items-start justify-between">
                                <span>{item.name}</span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={async () => {
                                        if (confirm(`「${item.name}」を削除しますか？`)) {
                                            await api.deleteItem(item.id);
                                            onReload();
                                        }
                                    }}
                                    aria-label={`${item.name}を削除`}
                                    className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </CardTitle>
                            {item.description && (
                                <CardDescription>{item.description}</CardDescription>
                            )}
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex flex-wrap gap-2">
                                <span className="inline-flex items-center text-xs font-semibold px-3 py-1 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 text-blue-800 dark:text-blue-200 rounded-full">
                                    <Tag className="mr-1 h-3 w-3" aria-hidden="true" />
                                    {mainTags.find((t) => t.id === item.main_tag_id)?.name}
                                </span>
                                {item.storage_location_id && (
                                    <span className="inline-flex items-center text-xs font-semibold px-3 py-1 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900 dark:to-emerald-900 text-green-800 dark:text-green-200 rounded-full">
                                        <MapPin className="mr-1 h-3 w-3" aria-hidden="true" />
                                        {storageLocations.find((s) => s.id === item.storage_location_id)?.name}
                                    </span>
                                )}
                            </div>
                            {item.sub_tags.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {item.sub_tags.map((st) => (
                                        <span
                                            key={st.id}
                                            className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full"
                                        >
                                            {st.name}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}

function StorageView({ storageLocations, mainTags, onReload }: {
    storageLocations: api.StorageLocation[];
    mainTags: api.MainTag[];
    onReload: () => void;
}) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [mainTagId, setMainTagId] = useState('');

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        if (!mainTagId) {
            toast.error('メインタグを選択してください');
            return;
        }

        setLoading(true);
        try {
            await api.createStorageLocation({
                name,
                description: description || undefined,
                main_tag_id: Number(mainTagId),
            });
            setOpen(false);
            setName('');
            setDescription('');
            setMainTagId('');
            toast.success('収納場所を作成しました');
            onReload();
        } catch (err) {
            console.error('Failed to create storage location:', err);
            toast.error('収納場所の作成に失敗しました');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                    <MapPin className="inline-block mr-2 h-6 w-6" aria-hidden="true" />
                    収納場所一覧
                </h2>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
                            新規作成
                        </Button>
                    </DialogTrigger>
                    <DialogContent aria-describedby="storage-dialog-description">
                        <DialogHeader>
                            <DialogTitle>新しい収納場所を作成</DialogTitle>
                            <DialogDescription id="storage-dialog-description">
                                収納場所の詳細情報を入力してください
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="storage-name">名前 <span className="text-red-500" aria-label="必須">*</span></Label>
                                <Input
                                    id="storage-name"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="収納場所名を入力"
                                    aria-required="true"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="storage-description">説明</Label>
                                <Textarea
                                    id="storage-description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="説明を入力（任意）"
                                    rows={3}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="storage-main-tag">メインタグ <span className="text-red-500" aria-label="必須">*</span></Label>
                                <Select required value={mainTagId} onValueChange={setMainTagId}>
                                    <SelectTrigger id="storage-main-tag" aria-required="true">
                                        <SelectValue placeholder="メインタグを選択" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {mainTags.map((t) => (
                                            <SelectItem key={t.id} value={String(t.id)}>
                                                {t.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex gap-2 pt-4">
                                <Button type="button" variant="outline" onClick={() => setOpen(false)} className="flex-1">
                                    キャンセル
                                </Button>
                                <Button type="submit" disabled={loading} className="flex-1">
                                    {loading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                                            <span>作成中...</span>
                                        </>
                                    ) : (
                                        '作成'
                                    )}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {storageLocations.map((loc) => (
                    <Card key={loc.id} className="hover:shadow-2xl transition-shadow">
                        <CardHeader>
                            <CardTitle className="flex items-start justify-between">
                                <span>{loc.name}</span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={async () => {
                                        if (confirm(`「${loc.name}」を削除しますか？`)) {
                                            await api.deleteStorageLocation(loc.id);
                                            onReload();
                                        }
                                    }}
                                    aria-label={`${loc.name}を削除`}
                                    className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </CardTitle>
                            {loc.description && (
                                <CardDescription>{loc.description}</CardDescription>
                            )}
                        </CardHeader>
                        <CardContent>
                            <span className="inline-flex items-center text-xs font-semibold px-3 py-1 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 text-blue-800 dark:text-blue-200 rounded-full">
                                <Tag className="mr-1 h-3 w-3" aria-hidden="true" />
                                {mainTags.find((t) => t.id === loc.main_tag_id)?.name}
                            </span>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}

function TagsView({ mainTags, subTags, onReload }: {
    mainTags: api.MainTag[];
    subTags: api.SubTag[];
    onReload: () => void;
}) {
    const [mainOpen, setMainOpen] = useState(false);
    const [subOpen, setSubOpen] = useState(false);
    const [mainLoading, setMainLoading] = useState(false);
    const [subLoading, setSubLoading] = useState(false);
    const [mainName, setMainName] = useState('');
    const [subName, setSubName] = useState('');

    async function handleMainSubmit(e: React.FormEvent) {
        e.preventDefault();
        setMainLoading(true);
        try {
            await api.createMainTag({ name: mainName });
            setMainOpen(false);
            setMainName('');
            toast.success('メインタグを作成しました');
            onReload();
        } catch (err) {
            console.error('Failed to create main tag:', err);
            toast.error('メインタグの作成に失敗しました');
        } finally {
            setMainLoading(false);
        }
    }

    async function handleSubSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSubLoading(true);
        try {
            await api.createSubTag({ name: subName });
            setSubOpen(false);
            setSubName('');
            toast.success('サブタグを作成しました');
            onReload();
        } catch (err) {
            console.error('Failed to create sub tag:', err);
            toast.error('サブタグの作成に失敗しました');
        } finally {
            setSubLoading(false);
        }
    }

    return (
        <div className="grid md:grid-cols-2 gap-8">
            <section aria-labelledby="main-tags-heading">
                <div className="flex justify-between items-center mb-6">
                    <h2 id="main-tags-heading" className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                        <Tag className="inline-block mr-2 h-6 w-6" aria-hidden="true" />
                        メインタグ
                    </h2>
                    <Dialog open={mainOpen} onOpenChange={setMainOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm">
                                <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
                                追加
                            </Button>
                        </DialogTrigger>
                        <DialogContent aria-describedby="main-tag-dialog-description">
                            <DialogHeader>
                                <DialogTitle>新しいメインタグを作成</DialogTitle>
                                <DialogDescription id="main-tag-dialog-description">
                                    メインタグの名前を入力してください
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleMainSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="main-tag-name">名前 <span className="text-red-500" aria-label="必須">*</span></Label>
                                    <Input
                                        id="main-tag-name"
                                        required
                                        value={mainName}
                                        onChange={(e) => setMainName(e.target.value)}
                                        placeholder="メインタグ名を入力"
                                        aria-required="true"
                                    />
                                </div>
                                <div className="flex gap-2 pt-4">
                                    <Button type="button" variant="outline" onClick={() => setMainOpen(false)} className="flex-1">
                                        キャンセル
                                    </Button>
                                    <Button type="submit" disabled={mainLoading} className="flex-1">
                                        {mainLoading ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                                                <span>作成中...</span>
                                            </>
                                        ) : (
                                            '作成'
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
                <div className="space-y-3">
                    {mainTags.map((tag) => (
                        <Card key={tag.id} className="hover:shadow-lg transition-shadow">
                            <CardContent className="flex justify-between items-center p-4">
                                <span className="font-semibold text-gray-800 dark:text-white">{tag.name}</span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={async () => {
                                        if (confirm(`「${tag.name}」を削除しますか？`)) {
                                            await api.deleteMainTag(tag.id);
                                            onReload();
                                        }
                                    }}
                                    aria-label={`${tag.name}を削除`}
                                    className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>
            <section aria-labelledby="sub-tags-heading">
                <div className="flex justify-between items-center mb-6">
                    <h2 id="sub-tags-heading" className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                        <Tags className="inline-block mr-2 h-6 w-6" aria-hidden="true" />
                        サブタグ
                    </h2>
                    <Dialog open={subOpen} onOpenChange={setSubOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" variant="secondary">
                                <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
                                追加
                            </Button>
                        </DialogTrigger>
                        <DialogContent aria-describedby="sub-tag-dialog-description">
                            <DialogHeader>
                                <DialogTitle>新しいサブタグを作成</DialogTitle>
                                <DialogDescription id="sub-tag-dialog-description">
                                    サブタグの名前を入力してください
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSubSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="sub-tag-name">名前 <span className="text-red-500" aria-label="必須">*</span></Label>
                                    <Input
                                        id="sub-tag-name"
                                        required
                                        value={subName}
                                        onChange={(e) => setSubName(e.target.value)}
                                        placeholder="サブタグ名を入力"
                                        aria-required="true"
                                    />
                                </div>
                                <div className="flex gap-2 pt-4">
                                    <Button type="button" variant="outline" onClick={() => setSubOpen(false)} className="flex-1">
                                        キャンセル
                                    </Button>
                                    <Button type="submit" disabled={subLoading} className="flex-1">
                                        {subLoading ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                                                <span>作成中...</span>
                                            </>
                                        ) : (
                                            '作成'
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
                <div className="space-y-3">
                    {subTags.map((tag) => (
                        <Card key={tag.id} className="hover:shadow-lg transition-shadow">
                            <CardContent className="flex justify-between items-center p-4">
                                <span className="font-semibold text-gray-800 dark:text-white">{tag.name}</span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={async () => {
                                        if (confirm(`「${tag.name}」を削除しますか？`)) {
                                            await api.deleteSubTag(tag.id);
                                            onReload();
                                        }
                                    }}
                                    aria-label={`${tag.name}を削除`}
                                    className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>
        </div>
    );
}