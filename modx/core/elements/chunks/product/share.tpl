<dialog class="hf-modal pdp-share-dialog" data-pdp-share-dialog aria-labelledby="pdp-share-title">
    <div class="hf-modal-head"><h2 id="pdp-share-title">Поделиться товаром</h2><button class="hf-modal-close" type="button" data-pdp-share-close aria-label="Закрыть окно">×</button></div>
    <p class="pdp-share-name">{$product.pagetitle|escape}</p>
    <div class="pdp-share-options">
        <a class="pdp-share-option" data-pdp-whatsapp target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#198e51" stroke-width="1.6"><path d="M4 19l1-4a8 8 0 1 1 4 4l-5 1z"/><path d="M9 8c-2 2 3 7 5 6l1-1-2-1-1 1-2-2 1-1-1-2z" stroke-linejoin="round"/></svg><span>WhatsApp</span><span aria-hidden="true">↗</span></a>
        <a class="pdp-share-option" data-pdp-telegram target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#269bd1" stroke-width="1.7" stroke-linejoin="round"><path d="M3 11l18-7-4 16-6-5-3 3v-6L21 4M8 12l3 3"/></svg><span>Telegram</span><span aria-hidden="true">↗</span></a>
        <a class="pdp-share-option" data-pdp-email><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/></svg><span>Email</span><span aria-hidden="true">↗</span></a>
    </div>
    <label class="pdp-share-label" for="pdp-share-url">Ссылка на товар</label>
    <div class="pdp-share-copy"><input id="pdp-share-url" type="url" readonly value="{$productUrl|escape}"><button class="button button-dark" type="button" data-pdp-copy>Копировать</button></div>
    <p class="pdp-share-status" data-pdp-share-status role="status" aria-live="polite"></p>
</dialog>
