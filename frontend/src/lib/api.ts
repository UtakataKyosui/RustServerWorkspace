const API_BASE = '/api';

export interface MainTag {
  id: number;
  name: string;
  description?: string;
}

export interface SubTag {
  id: number;
  name: string;
  description?: string;
}

export interface StorageLocation {
  id: number;
  name: string;
  description?: string;
  main_tag_id: number;
}

export interface Item {
  id: number;
  name: string;
  description?: string;
  main_tag_id: number;
  storage_location_id?: number;
  sub_tags: SubTagInfo[];
}

export interface SubTagInfo {
  id: number;
  name: string;
}

export interface CreateMainTagParams {
  name: string;
  description?: string;
}

export interface CreateSubTagParams {
  name: string;
  description?: string;
}

export interface CreateStorageLocationParams {
  name: string;
  description?: string;
  main_tag_id: number;
}

export interface CreateItemParams {
  name: string;
  description?: string;
  main_tag_id: number;
  storage_location_id?: number;
  sub_tag_ids?: number[];
}

export interface UpdateItemParams {
  name?: string;
  description?: string;
  main_tag_id?: number;
  storage_location_id?: number | null;
  sub_tag_ids?: number[];
}

// Main Tags
export async function fetchMainTags(): Promise<MainTag[]> {
  const res = await fetch(`${API_BASE}/main_tags`);
  return res.json();
}

export async function createMainTag(params: CreateMainTagParams): Promise<MainTag> {
  const res = await fetch(`${API_BASE}/main_tags`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return res.json();
}

export async function deleteMainTag(id: number): Promise<void> {
  await fetch(`${API_BASE}/main_tags/${id}`, { method: 'DELETE' });
}

// Sub Tags
export async function fetchSubTags(): Promise<SubTag[]> {
  const res = await fetch(`${API_BASE}/sub_tags`);
  return res.json();
}

export async function createSubTag(params: CreateSubTagParams): Promise<SubTag> {
  const res = await fetch(`${API_BASE}/sub_tags`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return res.json();
}

export async function deleteSubTag(id: number): Promise<void> {
  await fetch(`${API_BASE}/sub_tags/${id}`, { method: 'DELETE' });
}

// Storage Locations
export async function fetchStorageLocations(): Promise<StorageLocation[]> {
  const res = await fetch(`${API_BASE}/storage_locations`);
  return res.json();
}

export async function createStorageLocation(
  params: CreateStorageLocationParams
): Promise<StorageLocation> {
  const res = await fetch(`${API_BASE}/storage_locations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return res.json();
}

export async function deleteStorageLocation(id: number): Promise<void> {
  await fetch(`${API_BASE}/storage_locations/${id}`, { method: 'DELETE' });
}

// Items
export async function fetchItems(): Promise<Item[]> {
  const res = await fetch(`${API_BASE}/items`);
  return res.json();
}

export async function createItem(params: CreateItemParams): Promise<Item> {
  const res = await fetch(`${API_BASE}/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return res.json();
}

export async function updateItem(id: number, params: UpdateItemParams): Promise<Item> {
  const res = await fetch(`${API_BASE}/items/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return res.json();
}

export async function deleteItem(id: number): Promise<void> {
  await fetch(`${API_BASE}/items/${id}`, { method: 'DELETE' });
}
