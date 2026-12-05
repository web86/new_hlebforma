{* A generated HTML slide, not a gallery file. The diagram is deliberately schematic. *}
<div class="pdp-size-visual" data-pdp-size{if $mainPhoto} hidden{/if}>
    <svg viewBox="0 0 180 80" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="23" y="22" width="134" height="34" rx="16" stroke-dasharray="3 5"/><path d="M23 10h134m-134 0 8-5m-8 5 8 5m126-5-8-5m8 5-8 5M167 22v34m0-34-4 7m4-7 4 7m-4 27-4-7m4 7 4-7"/></svg>
    <h2>Размеры и вместимость</h2>
    {if $diameter || $length || $width || $height}
        <dl class="pdp-size-values">
            {if $diameter}<div><dt>Диаметр</dt><dd>Ø {$diameter|escape} см</dd></div>{/if}
            {if $length}<div><dt>Длина</dt><dd>{$length|escape} см</dd></div>{/if}
            {if $width}<div><dt>Ширина</dt><dd>{$width|escape} см</dd></div>{/if}
            {if $height}<div><dt>Высота</dt><dd>{$height|escape} см</dd></div>{/if}
        </dl>
    {/if}
    {if $capacity}<p class="pdp-size-capacity"><strong>{$capacity|escape}</strong> теста до выпечки</p>{/if}
    <p class="pdp-size-note">Схематичное изображение · не в масштабе</p>
</div>
