<footer class="ar-author-footer" data-ar-engagement data-resource-id="{$_modx->resource.id|escape}" aria-label="Автор и действия со статьёй">
    {if $ed.current.author}<div class="ar-author"><span class="ar-author-avatar" aria-hidden="true">{$ed.current.initials|escape}</span><div><span class="ar-author-label">Автор статьи</span><strong>{$ed.current.author|escape}</strong></div></div>{/if}
    <div class="ar-article-actions">
        <span class="ar-views" title="Просмотры в этом браузере"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></svg><span data-ar-views>—</span><span class="ar-sr-only"> просмотров в этом браузере</span></span>
        <button type="button" class="ar-like" data-ar-like aria-pressed="false" aria-label="Нравится" disabled><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M20.8 8.6c0 4.2-8.8 9.7-8.8 9.7S3.2 12.8 3.2 8.6a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z"/></svg><span data-ar-like-count>—</span></button>
        <button type="button" class="ar-share" data-ar-share disabled><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M5 11v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8"/></svg><span>Поделиться</span></button>
    </div>
    <small class="ar-engagement-note">Просмотры и отметки «Нравится» — в этом браузере, не общая статистика.</small>
    <div class="ar-share-fallback" data-ar-share-fallback hidden><label>Ссылка на статью<input type="url" data-ar-share-url readonly></label></div>
    <span class="ar-share-status" data-ar-share-status role="status"></span>
</footer>
