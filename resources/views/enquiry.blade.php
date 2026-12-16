<div style="font:16px/1.6 Arial;color:#101936;max-width:560px;margin:auto">
    <h2 style="background:#214eea;color:white;padding:20px">Forma · Product enquiry</h2>
    <h3>{{ $product['name'] }}</h3>
    <p>Product #{{ $product['id'] }} · USD {{ number_format($product['price'], 2) }}</p>
    <hr>
    <p>From <strong>{{ $contact['name'] }}</strong> &lt;{{ $contact['email'] }}&gt;</p>
    <p style="white-space:pre-wrap;background:#edf3ff;padding:20px">{{ $contact['message'] ?? 'Please contact me about this product.' }}</p>
    <p>Reply to this email to contact the customer.</p>
</div>
