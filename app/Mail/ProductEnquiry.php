<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;

class ProductEnquiry extends Mailable
{
    public function __construct(public array $product, public array $contact) {}

    public function build(): self
    {
        return $this->subject('Forma enquiry #'.$this->product['id'].' — '.$this->product['name'])
            ->replyTo($this->contact['email'], $this->contact['name'])
            ->view('enquiry');
    }
}
