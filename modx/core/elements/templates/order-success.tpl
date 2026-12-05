{extends 'file:templates/base.tpl'}

{block 'head'}
    {parent}
    <meta name="referrer" content="no-referrer">
    <link rel="stylesheet" href="/assets/hlebforma/css/checkout.css?v=0.5.0">
{/block}

{block 'content'}
    <section class="container hf-order-result">
        {'!hfOrderConfirmation' | snippet}
    </section>
{/block}

{block 'connections'}{/block}
