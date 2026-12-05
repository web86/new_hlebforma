{* Only gallery originals returned by msGallery; prefer existing WebP derivatives. *}
{set $mainPhoto = ''}
{if $gallery[0]?}
    {if $gallery[0].large?}
        {set $mainPhoto = $gallery[0].large}
    {elseif $gallery[0].medium?}
        {set $mainPhoto = $gallery[0].medium}
    {elseif $gallery[0].url?}
        {set $mainPhoto = $gallery[0].url}
    {/if}
{/if}
{if !$mainPhoto}
    {if $product.image?}
        {set $mainPhoto = $product.image}
    {elseif $product.thumb?}
        {set $mainPhoto = $product.thumb}
    {/if}
{/if}
<div class="pdp-gallery" data-pdp-gallery>
    <div class="pdp-stage" data-pdp-stage>
        {if $mainPhoto}
            <a class="pdp-zoom" href="{$mainPhoto|escape}" data-pdp-zoom aria-label="Увеличить фото товара">
                <img src="{$mainPhoto|escape}" alt="{$product.pagetitle|escape}" fetchpriority="high" decoding="async" data-pdp-image>
                <span class="pdp-zoom-mark" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M10.5 7.5v6M7.5 10.5h6"/></svg></span>
            </a>
            <button type="button" class="pdp-prev" data-pdp-step="-1" aria-label="Предыдущее фото" hidden>‹</button>
            <button type="button" class="pdp-next" data-pdp-step="1" aria-label="Следующее фото" hidden>›</button>
        {else}
            <div class="pdp-photo-unavailable">Фотография товара пока не добавлена</div>
        {/if}
    </div>
    {if $mainPhoto}<p class="pdp-caption" data-pdp-caption aria-live="polite">Фото товара</p>{/if}
    {if $gallery[0]?}
        <div class="pdp-thumbs" data-pdp-thumbs aria-label="Фотографии товара">
            {foreach $gallery as $photoIndex => $photoItem}
                {set $displayPhoto = ''}
                {if $photoItem.large?}
                    {set $displayPhoto = $photoItem.large}
                {elseif $photoItem.medium?}
                    {set $displayPhoto = $photoItem.medium}
                {elseif $photoItem.url?}
                    {set $displayPhoto = $photoItem.url}
                {/if}
                {if $displayPhoto}
                    {set $thumbPhoto = $displayPhoto}
                    {if $photoItem.small?}
                        {set $thumbPhoto = $photoItem.small}
                    {elseif $photoItem.medium?}
                        {set $thumbPhoto = $photoItem.medium}
                    {/if}
                    {set $photoLabel = 'Фото товара'}
                    {if $photoIndex == 1}
                        {set $photoLabel = 'Готовый хлеб'}
                    {elseif $photoIndex > 1}
                        {set $photoLabel = 'Фото ' ~ ($photoIndex + 1)}
                    {/if}
                    <a class="pdp-thumb" href="{$displayPhoto|escape}" data-pdp-thumb data-pdp-label="{$photoLabel|escape}"{if $photoIndex == 0} aria-current="true"{/if} aria-label="Показать: {$photoLabel|escape}">
                        <img src="{$thumbPhoto|escape}" alt="" loading="lazy" decoding="async">
                        <span>{$photoLabel|escape}</span>
                    </a>
                {/if}
            {/foreach}
        </div>
    {/if}
    <dialog class="pdp-lightbox" data-pdp-lightbox aria-label="Увеличенное фото товара">
        <button type="button" class="pdp-lightbox-close" data-pdp-close aria-label="Закрыть фотографию">×</button>
        <img alt="" data-pdp-full>
        <p class="pdp-lightbox-caption" data-pdp-full-caption></p>
    </dialog>
</div>
